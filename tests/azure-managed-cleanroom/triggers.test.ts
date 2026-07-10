/**
 * Trigger Tests for azure-managed-cleanroom
 *
 * Tests that verify the skill triggers on appropriate prompts
 * and does NOT trigger on unrelated prompts.
 */

import { TriggerMatcher } from "../utils/trigger-matcher";
import { loadSkill, LoadedSkill } from "../utils/skill-loader";

const SKILL_NAME = "azure-managed-cleanroom";

describe(`${SKILL_NAME} - Trigger Tests`, () => {
  let triggerMatcher: TriggerMatcher;
  let skill: LoadedSkill;

  beforeAll(async () => {
    skill = await loadSkill(SKILL_NAME);
    triggerMatcher = new TriggerMatcher(skill);
  });

  describe("Should Trigger", () => {
    const shouldTriggerPrompts: string[] = [
      // Collaboration lifecycle
      "Create a confidential clean room collaboration in Azure",
      "How do I create an ACCR instance?",
      "Enable the analytics workload on my cleanroom collaboration",
      "Add a collaborator to my managed cleanroom",
      "Accept my cleanroom collaboration invitation",
      // Datasets
      "Publish a dataset to my Azure clean room",
      "Onboard my data into a confidential cleanroom collaboration",
      "Validate and publish a dataset with CPK encryption in the clean room",
      // Queries
      "Author and publish a Spark SQL query in my clean room",
      "Approve a query in my managed cleanroom",
      "Run an approved cleanroom query and monitor the run",
      "Retrieve the output of my clean room query",
      // Overlap analysis scenario
      "Run an overlap analysis between two parties using a confidential clean room",
      // Audit
      "Show audit events for my cleanroom collaboration",
    ];

    test.each(shouldTriggerPrompts)(
      'triggers on: "%s"',
      (prompt) => {
        const result = triggerMatcher.shouldTrigger(prompt);
        expect(result.triggered).toBe(true);
      }
    );
  });

  describe("Should NOT Trigger", () => {
    const shouldNotTriggerPrompts: string[] = [
      "What is the weather today?",
      "Help me write a poem",
      "Explain quantum computing",
      "Help me with AWS S3 bucket naming",
      "What is the best pizza topping?",
      "How do I use Docker?",
    ];

    test.each(shouldNotTriggerPrompts)(
      'does not trigger on: "%s"',
      (prompt) => {
        const result = triggerMatcher.shouldTrigger(prompt);
        expect(result.triggered).toBe(false);
      }
    );
  });

  describe("Trigger Keywords Snapshot", () => {
    test("skill keywords match snapshot", () => {
      expect(triggerMatcher.getKeywords()).toMatchSnapshot();
    });

    test("skill description triggers match snapshot", () => {
      expect({
        name: skill.metadata.name,
        description: skill.metadata.description,
        extractedKeywords: triggerMatcher.getKeywords()
      }).toMatchSnapshot();
    });
  });

  describe("Edge Cases", () => {
    test("handles empty prompt", () => {
      const result = triggerMatcher.shouldTrigger("");
      expect(result.triggered).toBe(false);
    });

    test("handles very long prompt", () => {
      const longPrompt = "confidential clean room publish dataset run query ".repeat(100);
      const result = triggerMatcher.shouldTrigger(longPrompt);
      expect(typeof result.triggered).toBe("boolean");
    });

    test("is case insensitive for cleanroom terms", () => {
      const result1 = triggerMatcher.shouldTrigger("PUBLISH DATASET TO CLEAN ROOM");
      const result2 = triggerMatcher.shouldTrigger("publish dataset to clean room");
      expect(result1.triggered).toBe(result2.triggered);
    });
  });
});
