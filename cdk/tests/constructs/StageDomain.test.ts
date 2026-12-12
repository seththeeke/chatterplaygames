import { Match, Template } from "aws-cdk-lib/assertions";
import { describe, expect, it } from "vitest";
import { ChatterPlayStage } from "../../lib/stage";
import { WEB_FIXTURE, testApp } from "../testApp";

function synth(stageName: "Test" | "Prod", context: Record<string, unknown> = {}) {
  const stage = new ChatterPlayStage(testApp(context), stageName, {
    stageName,
    webAssetPath: WEB_FIXTURE,
    env: { region: "us-east-1" },
  });
  return Template.fromStack(stage.app);
}

describe("StageDomain", () => {
  it.each([
    ["Test", "test.chatterplaygames.com", "test-api.chatterplaygames.com"],
    ["Prod", "chatterplaygames.com", "api.chatterplaygames.com"],
  ] as const)("certifies and routes the %s hosts", (stageName, web, api) => {
    const template = synth(stageName);
    template.resourceCountIs("AWS::CertificateManager::Certificate", 1);
    template.hasResourceProperties("AWS::CertificateManager::Certificate", {
      DomainName: web,
      SubjectAlternativeNames: [api],
      ValidationMethod: "DNS",
    });
    template.resourceCountIs("AWS::Route53::RecordSet", 3);
    for (const [Name, Type, dnsName] of [
      [`${web}.`, "A", "WebDistribution"],
      [`${web}.`, "AAAA", "WebDistribution"],
      [`${api}.`, "A", "ApiDomainName"],
    ] as const)
      template.hasResourceProperties("AWS::Route53::RecordSet", {
        Name,
        Type,
        AliasTarget: Match.objectLike({
          DNSName: { "Fn::GetAtt": [Match.stringLikeRegexp(dnsName), Match.anyValue()] },
        }),
      });
  });

  it("requires the hosted zone id in context", () => {
    expect(() => synth("Test", { "chatterplay:hostedZoneId": undefined })).toThrow("hostedZoneId");
  });
});
