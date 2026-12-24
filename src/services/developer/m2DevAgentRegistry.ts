// src/services/developer/m2DevAgentRegistry.ts
/**
 * M2 DEV AGENT REGISTRY
 * Module ID: MOD-M2-DEV-ENGINE
 * 
 * Extensible pluggable registry for future M2-owned development agents.
 * 
 * Allows new specialized agents (e.g. Architect Agent, Security Agent, Refactor Agent)
 * to be plugged in without redesigning the core engine.
 */

import { DevAgentDefinition } from '../../types/m2DeveloperEngineTypes';

export class M2DevAgentRegistry {
  private agents: Map<string, DevAgentDefinition> = new Map();

  constructor() {
    this.registerBuiltInAgents();
  }

  private registerBuiltInAgents(): void {
    const builtIns: DevAgentDefinition[] = [
      {
        agentId: 'AGT-ARCHITECT',
        name: 'M2 Platform Architect Agent',
        specialization: 'ARCHITECT',
        description: 'Analyzes multi-module system topology, dependencies, and boundary contracts.',
        status: 'ACTIVE',
        capabilities: ['TOPOLOGY_ANALYSIS', 'INTERFACE_SYNTHESIS', 'CONTRACT_VALIDATION'],
      },
      {
        agentId: 'AGT-CODER',
        name: 'M2 Code Synthesis Agent',
        specialization: 'CODER',
        description: 'Generates non-destructive TypeScript and React implementations conforming to M2 guidelines.',
        status: 'ACTIVE',
        capabilities: ['CODE_GENERATION', 'SCAFFOLDING', 'NON_DESTRUCTIVE_PATCHING'],
      },
      {
        agentId: 'AGT-SECURITY',
        name: 'M2 Zero-Trust Security Sentinel Agent',
        specialization: 'SECURITY',
        description: 'Enforces RBAC policies, scans AST for prohibited dynamic code, and prevents auth bypass.',
        status: 'ACTIVE',
        capabilities: ['AST_SECURITY_SCAN', 'CREDENTIAL_LEAK_DETECTION', 'RBAC_COMPLIANCE'],
      },
      {
        agentId: 'AGT-DEBUGGER',
        name: 'M2 Diagnostic & Repair Agent',
        specialization: 'DEBUGGER',
        description: 'Integrates with M2 Crashed Centre to diagnose stack traces and generate verified fixes.',
        status: 'ACTIVE',
        capabilities: ['FAULT_DIAGNOSTICS', 'STACK_TRACE_PARSING', 'SELF_HEALING_PROPOSALS'],
      },
      {
        agentId: 'AGT-TESTER',
        name: 'M2 Sandbox Verification Agent',
        specialization: 'TEST_ENGINEER',
        description: 'Executes simulated builds and automated test suites before changes are applied.',
        status: 'ACTIVE',
        capabilities: ['SANDBOX_BUILD', 'REGRESSION_TESTING', 'COVERAGE_CALCULATION'],
      },
      {
        agentId: 'AGT-LIFECYCLE',
        name: 'M2 Release & Package Agent',
        specialization: 'LIFECYCLE',
        description: 'Orchestrates the 14-stage application lifecycle from Plan through Backup/Recover.',
        status: 'ACTIVE',
        capabilities: ['LIFECYCLE_STAGE_GATE', 'PACKAGE_CREATION', 'EXPORT_AUTHORIZATION'],
      },
    ];

    builtIns.forEach((agent) => this.agents.set(agent.agentId, agent));
  }

  public registerAgent(agent: DevAgentDefinition): void {
    this.agents.set(agent.agentId, agent);
  }

  public getAgent(agentId: string): DevAgentDefinition | undefined {
    return this.agents.get(agentId);
  }

  public getAllAgents(): DevAgentDefinition[] {
    return Array.from(this.agents.values());
  }

  public getAgentsBySpecialization(spec: DevAgentDefinition['specialization']): DevAgentDefinition[] {
    return this.getAllAgents().filter((a) => a.specialization === spec);
  }
}

export const m2DevAgentRegistry = new M2DevAgentRegistry();
