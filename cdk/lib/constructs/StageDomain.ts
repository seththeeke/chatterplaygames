import { Certificate, CertificateValidation } from "aws-cdk-lib/aws-certificatemanager";
import type { DomainName } from "aws-cdk-lib/aws-apigatewayv2";
import type { Distribution } from "aws-cdk-lib/aws-cloudfront";
import {
  AaaaRecord,
  ARecord,
  HostedZone,
  RecordTarget,
  type IHostedZone,
} from "aws-cdk-lib/aws-route53";
import { ApiGatewayv2DomainProperties, CloudFrontTarget } from "aws-cdk-lib/aws-route53-targets";
import { Construct } from "constructs";
import { DOMAIN_NAME, STAGE_HOSTS, type StageHosts, type StageName } from "../config";

export interface StageDomainProps {
  stage: StageName;
}

/**
 * The stage's host names under the product's domain (cdk-stacks.md section
 * 8): one certificate for the web and API hosts, validated through DNS, and
 * the alias records. The hosted zone was created with the registration, so it
 * is named by id from context and synth needs no credentials.
 */
export class StageDomain extends Construct {
  readonly hosts: StageHosts;
  readonly certificate: Certificate;
  private readonly zone: IHostedZone;

  constructor(scope: Construct, id: string, props: StageDomainProps) {
    super(scope, id);
    const hostedZoneId = this.node.tryGetContext("chatterplay:hostedZoneId") as string | undefined;
    if (hostedZoneId === undefined) throw new Error("Set chatterplay:hostedZoneId in cdk.json.");
    this.hosts = STAGE_HOSTS[props.stage];
    this.zone = HostedZone.fromHostedZoneAttributes(this, "Zone", {
      hostedZoneId,
      zoneName: DOMAIN_NAME,
    });
    this.certificate = new Certificate(this, "Certificate", {
      domainName: this.hosts.web,
      subjectAlternativeNames: [this.hosts.api],
      validation: CertificateValidation.fromDns(this.zone),
    });
  }

  /** Points the web host at the distribution, which answers on IPv4 and IPv6. */
  routeWeb(distribution: Distribution): void {
    const record = {
      zone: this.zone,
      recordName: this.hosts.web,
      target: RecordTarget.fromAlias(new CloudFrontTarget(distribution)),
    };
    new ARecord(this, "WebIpv4", record);
    new AaaaRecord(this, "WebIpv6", record);
  }

  /** Points the API host at its regional endpoint, which answers on IPv4 only. */
  routeApi(domainName: DomainName): void {
    new ARecord(this, "ApiIpv4", {
      zone: this.zone,
      recordName: this.hosts.api,
      target: RecordTarget.fromAlias(
        new ApiGatewayv2DomainProperties(
          domainName.regionalDomainName,
          domainName.regionalHostedZoneId,
        ),
      ),
    });
  }
}
