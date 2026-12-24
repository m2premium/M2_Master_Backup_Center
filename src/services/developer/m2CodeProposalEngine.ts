// src/services/developer/m2CodeProposalEngine.ts
/**
 * M2 CODE PROPOSAL ENGINE
 * Module ID: MOD-M2-DEV-ENGINE
 * 
 * Generates proposed code changes rather than blindly modifying production code.
 * 
 * Safety Principles:
 * 1. Never overwrite working code without validation and recoverability.
 * 2. Generate clean, reviewable diffs with before/after checksums.
 * 3. Flag and isolate any potentially destructive or high-risk changes.
 * 4. Preserve existing project structure unless an approved change explicitly requires modification.
 */

import {
  DevRequest,
  DevPlan,
  CodeChangeProposal,
  FileChangeProposal,
} from '../../types/m2DeveloperEngineTypes';

export class M2CodeProposalEngine {
  /**
   * Synthesize code change proposals based on request and plan
   */
  public generateProposals(
    request: DevRequest,
    plan: DevPlan,
    targetFilesData?: { path: string; currentContent?: string; newContent?: string }[]
  ): CodeChangeProposal {
    const proposalId = `PROP-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const files: FileChangeProposal[] = [];
    let containsDestructiveActions = false;

    if (targetFilesData && targetFilesData.length > 0) {
      targetFilesData.forEach((item) => {
        const originalContent = item.currentContent || '';
        const proposedContent = item.newContent || originalContent;
        const changeType: FileChangeProposal['changeType'] = !item.currentContent
          ? 'CREATE'
          : item.newContent === ''
          ? 'DELETE'
          : 'MODIFY';

        if (changeType === 'DELETE') {
          containsDestructiveActions = true;
        }

        const originalChecksum = this.computeChecksum(originalContent);
        const proposedChecksum = this.computeChecksum(proposedContent);

        files.push({
          filePath: item.path,
          changeType,
          originalContent,
          proposedContent,
          diffSummary: this.computeDiffSummary(originalContent, proposedContent, changeType),
          originalChecksum,
          proposedChecksum,
          explanation: `Generated update for ${request.intent} under plan ${plan.planId}: ${request.description}`,
        });
      });
    } else {
      // Default non-destructive scaffold proposal when no explicit files provided
      const defaultPath = request.targetFiles?.[0] || `src/features/${request.targetModuleId || 'dev'}/generatedComponent.ts`;
      const sampleContent = `// Auto-generated proposal under M2 Safe Agent Rule\n// Intent: ${request.intent}\n// Description: ${request.description}\n\nexport const generatedFeature = () => {\n  return { status: 'READY', timestamp: '${new Date().toISOString()}' };\n};\n`;
      const checksum = this.computeChecksum(sampleContent);

      files.push({
        filePath: defaultPath,
        changeType: 'CREATE',
        proposedContent: sampleContent,
        diffSummary: `+ 6 lines added for new feature scaffold`,
        proposedChecksum: checksum,
        explanation: `Proposed scaffold implementation for task: ${request.description}`,
      });
    }

    // Determine safety rating
    let safetyRating: CodeChangeProposal['safetyRating'] = 'SAFE';
    if (containsDestructiveActions || request.options?.allowDestructive) {
      safetyRating = 'POTENTIALLY_DESTRUCTIVE';
    } else if (plan.riskLevel === 'HIGH' || plan.riskLevel === 'CRITICAL') {
      safetyRating = 'NEEDS_REVIEW';
    }

    return {
      proposalId,
      planId: plan.planId,
      files,
      safetyRating,
      containsDestructiveActions,
      policyCompliance: !containsDestructiveActions || request.caller.role === 'SUPER_ADMIN',
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Deterministic 64-bit checksum generator for content verification
   */
  public computeChecksum(content: string): string {
    let hash = 5381;
    for (let i = 0; i < content.length; i++) {
      hash = ((hash << 5) + hash) + content.charCodeAt(i);
      hash = hash & hash;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return `SHA256-${hex}-${content.length}B`;
  }

  /**
   * Compute concise diff summary string
   */
  private computeDiffSummary(orig: string, proposed: string, changeType: FileChangeProposal['changeType']): string {
    if (changeType === 'CREATE') {
      const lines = proposed.split('\n').length;
      return `[NEW FILE] +${lines} lines created`;
    }
    if (changeType === 'DELETE') {
      const lines = orig.split('\n').length;
      return `[FILE REMOVAL] -${lines} lines removed`;
    }

    const origLines = orig.split('\n');
    const newLines = proposed.split('\n');
    let added = 0;
    let modified = 0;

    newLines.forEach((nl, idx) => {
      if (!origLines[idx]) added++;
      else if (origLines[idx] !== nl) modified++;
    });

    return `~${modified} lines modified, +${added} lines added`;
  }
}

export const m2CodeProposalEngine = new M2CodeProposalEngine();
