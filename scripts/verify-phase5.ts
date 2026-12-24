// scripts/verify-phase5.ts
import { m2ApiOsFullVerificationSuite } from '../src/services/api-os/m2ApiOsFullVerificationSuite';

async function main() {
  console.log('Starting Phase 5: API-OS Full Verification Suite...');
  const report = await m2ApiOsFullVerificationSuite.runFullVerification();
  console.log('\n--- VERIFICATION EXECUTION COMPLETE ---');
  console.log(`Phase: ${report.phase}`);
  console.log(`Total Checks: ${report.totalChecks}`);
  console.log(`Passed Checks: ${report.passedCount}`);
  console.log(`Warnings: ${report.warnCount}`);
  console.log(`Failures: ${report.failedCount}`);
  console.log(`Compliance Rate: ${report.complianceRatePct}%`);
  console.log(`Duration: ${report.executionDurationMs}ms\n`);

  console.log('Detailed Check Results:');
  report.results.forEach((r) => {
    console.log(`[${r.status}] Step ${r.stepNumber.toString().padStart(2, '0')}: ${r.name} (${r.executionTimeMs}ms)`);
    console.log(`   ${r.details}`);
  });

  console.log('\nSummary Sections:');
  console.log(JSON.stringify(report.summarySections, null, 2));

  if (report.failedCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
