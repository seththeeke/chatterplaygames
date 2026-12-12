/** Stage names and naming helpers shared by every stack and construct (cdk-stacks.md section 1). */

export const STAGE_NAMES = ["Test", "Prod"] as const;

export type StageName = (typeof STAGE_NAMES)[number];

export const PROJECT_NAME = "ChatterPlay";

/**
 * The product's first name, kept on what CloudFormation can only rename by
 * replacing it: DynamoDB tables, and the stage stacks that own player data
 * and identities (cdk-stacks.md section 1.1). Never use it for anything new
 * that can be replaced freely.
 */
export const RETAINED_PREFIX = "AllPlay";

export const DEFAULT_REGION = "us-east-1";

function stageScoped(prefix: string, base: string, stage: StageName): string {
  if (!/^[A-Za-z][A-Za-z0-9]*$/.test(base)) {
    throw new Error(`Resource base name must be alphanumeric PascalCase, got '${base}'`);
  }
  return `${prefix}-${base}-${stage}`;
}

/** Physical name for a stage-scoped resource, for example `ChatterPlay-GameApi-Test`. */
export function resourceName(base: string, stage: StageName): string {
  return stageScoped(PROJECT_NAME, base, stage);
}

/** Physical name of an entity's table, for example `AllPlay-Players-Test`. */
export function tableName(entity: string, stage: StageName): string {
  return stageScoped(RETAINED_PREFIX, entity, stage);
}

/** Stack name for a stage, for example `AllPlayStateful-Test`. */
export function stackName(kind: "Stateful" | "App", stage: StageName): string {
  return `${RETAINED_PREFIX}${kind}-${stage}`;
}

export function isProd(stage: StageName): boolean {
  return stage === "Prod";
}

/** The registered domain (cdk-stacks.md section 8). */
export const DOMAIN_NAME = "chatterplaygames.com";

export interface StageHosts {
  web: string;
  api: string;
}

/** Each stage's host names. */
export const STAGE_HOSTS: Readonly<Record<StageName, StageHosts>> = {
  Test: { web: `test.${DOMAIN_NAME}`, api: `test-api.${DOMAIN_NAME}` },
  Prod: { web: DOMAIN_NAME, api: `api.${DOMAIN_NAME}` },
};

/** Who may play a stage (productionalization.md section 3). */
export type AccessMode = "OPEN" | "INVITE_ONLY";

/** Every difference between Test and Prod (productionalization.md section 2). */
export interface StageSettings {
  accessMode: AccessMode;
  /** Games per window for a player without their own limit: `5/DAY` or `UNLIMITED` (section 5). */
  defaultGameLimit: string;
}

export const STAGE_SETTINGS: Readonly<Record<StageName, StageSettings>> = {
  Test: { accessMode: "INVITE_ONLY", defaultGameLimit: "UNLIMITED" },
  Prod: { accessMode: "OPEN", defaultGameLimit: "5/DAY" },
};
