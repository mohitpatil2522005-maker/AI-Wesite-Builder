import type { Repo } from "../data/repo.js";
import type { AgentStep, UserRecord, WebsiteRecord } from "../types.js";
import { env } from "../config/env.js";
import {
  planSpec,
  writeComponent,
  checkBuild,
  deductCredits,
  deploy,
} from "./tools.js";

/**
 * THE AGENT BRAIN.
 *
 * Implements a simple ReAct-style loop:  the agent records a "thought"
 * (reasoning), takes an "action" (calls a tool), then logs the "observation"
 * (the result), and repeats until the website is generated and deployed.
 *
 * Pseudocode of the loop:
 *
 *   1. THINK  : break the prompt into a structured spec
 *   2. ACT    : planSpec(prompt)              -> OBSERVE spec
 *   3. THINK  : do we have enough credits?
 *   4. ACT    : deductCredits(user, COST)     -> OBSERVE new balance
 *   5. ACT    : writeComponent(spec)          -> OBSERVE html
 *   6. ACT    : checkBuild(html)              -> OBSERVE ok / retry once
 *   7. ACT    : deploy(websiteId)             -> OBSERVE live url
 *   8. DONE   : return the deployed website record
 *
 * Memory:
 *   - short-term = the `steps[]` trace built during this run
 *   - long-term  = every WebsiteRecord saved in the DB (past iterations,
 *                  themes and prompts the user can revisit on their dashboard)
 */

export interface AgentResult {
  website: WebsiteRecord;
  remainingCredits: number;
}

export class WebsiteAgent {
  private steps: AgentStep[] = [];

  constructor(private repo: Repo) {}

  private think(content: string) {
    this.steps.push({ type: "thought", content });
  }
  private act(tool: string, content: string) {
    this.steps.push({ type: "action", tool, content });
  }
  private observe(content: string) {
    this.steps.push({ type: "observation", content });
  }

  /** Run the full generation pipeline for one prompt. */
  async run(user: UserRecord, prompt: string): Promise<AgentResult> {
    const cost = env.GENERATION_COST;

    // 1 + 2. Understand the request -> structured spec.
    this.think(`Analysing the request to identify name, theme, sections and features.`);
    this.act("plan_spec", `planSpec("${prompt}")`);
    const spec = await planSpec(prompt);
    this.observe(
      `Spec ready: "${spec.name}" (${spec.theme}). Sections: ${spec.sections.join(
        ", "
      )}. Features: ${spec.features.join(", ") || "none"}.`
    );

    // 3 + 4. Check + deduct credits (may throw InsufficientCreditsError).
    this.think(`Generation costs ${cost} credits. Checking the user's balance.`);
    this.act("deduct_credits", `deductCredits(user, ${cost})`);
    const remaining = await deductCredits(this.repo, user.id, cost);
    this.observe(`Deducted ${cost} credits. Remaining balance: ${remaining}.`);

    // Create the website record early so the trace is persisted even on failure.
    let website = await this.repo.createWebsite({
      userId: user.id,
      prompt,
      name: spec.name,
      theme: spec.theme,
      status: "building",
      spec,
      files: [],
      html: "",
      steps: this.steps,
      creditsUsed: cost,
    });

    try {
      // 5. Write the code.
      this.think(`Drafting the website UI from the spec.`);
      this.act("write_component", `writeComponent(spec)`);
      let html = writeComponent(spec);
      this.observe(`Generated ${html.length} characters of HTML/CSS/JS.`);

      // 6. Verify the build; retry once if it fails.
      this.think(`Verifying the generated document is well-formed.`);
      this.act("check_build", `checkBuild(html)`);
      let build = checkBuild(html);
      if (!build.ok) {
        this.observe(`Build issues: ${build.errors.join(", ")}. Regenerating once.`);
        this.act("write_component", `writeComponent(spec) [retry]`);
        html = writeComponent(spec);
        build = checkBuild(html);
      }
      if (!build.ok) {
        throw new Error(`Build failed: ${build.errors.join(", ")}`);
      }
      this.observe(`Build OK — document is well-formed.`);

      // 7. Deploy.
      this.think(`Deploying the finished site to a live URL.`);
      this.act("deploy_to_cloud", `deploy(${website.id})`);
      const deployUrl = await deploy(website.id);
      this.observe(`Deployed successfully at ${deployUrl}.`);

      // 8. Persist the final result.
      website =
        (await this.repo.updateWebsite(website.id, {
          status: "deployed",
          html,
          files: [{ path: "index.html", content: html }],
          deployUrl,
          steps: this.steps,
        })) ?? website;

      return { website, remainingCredits: remaining };
    } catch (error) {
      // Mark the record as failed and refund the credits we deducted.
      this.observe(
        `Generation failed: ${error instanceof Error ? error.message : String(error)}.`
      );
      const refunded = await this.repo.findUserById(user.id);
      if (refunded) {
        await this.repo.updateUser(user.id, { credits: refunded.credits + cost });
      }
      website =
        (await this.repo.updateWebsite(website.id, {
          status: "failed",
          steps: this.steps,
          creditsUsed: 0,
        })) ?? website;
      throw error;
    }
  }
}
