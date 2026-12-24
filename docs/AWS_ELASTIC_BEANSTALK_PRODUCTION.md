# M2 AI MASTER — AWS Elastic Beanstalk Production Infrastructure Requirements

> **Stage:** `DEVELOP ONLY` — Reference specification for configuring the **existing** AWS Elastic Beanstalk Node.js environment. Do not create duplicate AWS environments.

## 1. Persistent Storage Strategy (Amazon EFS + AES-256-GCM Encrypted Vault)
- **Active Storage:** Encrypted `AES-256-GCM` persistent vault (`m2_master_api_store.aes256gcm.json` & GitHub vault artifacts) stored on Amazon EFS at `/mnt/efs/m2_vault`.
- **Configuration Included:** `.ebextensions/01_efs_and_vault.config` + `.platform/hooks/predeploy/02_mount_m2_efs.sh` install `amazon-efs-utils`, load Elastic Beanstalk properties via `/opt/elasticbeanstalk/bin/get-config environment`, mount `${M2_EFS_FILE_SYSTEM_ID}` over TLS (`_netdev,tls`), and fail closed (`exit 1`) if production EFS is unconfigured or unmounted. Node.js startup (`validateM2MasterStartupReadiness`) additionally verifies `/proc/mounts` for an active `efs`/`nfs4` mount before booting.
- **Nginx & Packaging Safety:** Server-level proxy rules live in `.platform/nginx/conf.d/elasticbeanstalk/01_m2_master_proxy.conf`, HTTP directives live in `.platform/nginx/conf.d/m2_master_http.conf`, and `.ebignore` excludes `.m2_runtime_vault/` and `*.key` from Elastic Beanstalk deployment bundles.
- **SQL Status:** PostgreSQL/SQL drivers are intentionally excluded (`database.connected=false`). Do not provision RDS unless a SQL persistence adapter is explicitly approved.
- **VPC Network Rule Required:** EFS Mount Target Security Group must allow inbound **NFS (TCP 2049)** from the Elastic Beanstalk EC2 instance Security Group.

## 2. IAM Instance Role Permissions (`aws-elasticbeanstalk-ec2-role`)
Attach least-privilege inline policy to the existing EB EC2 Instance Profile role:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "M2MasterReadSecretsManager",
      "Effect": "Allow",
      "Action": [
        "secretsmanager:GetSecretValue",
        "secretsmanager:DescribeSecret"
      ],
      "Resource": [
        "arn:aws:secretsmanager:<AWS_REGION>:<ACCOUNT_ID>:secret:m2-master/*"
      ]
    },
    {
      "Sid": "M2MasterManageGitHubVaultSecret",
      "Effect": "Allow",
      "Action": [
        "secretsmanager:PutSecretValue",
        "secretsmanager:CreateSecret"
      ],
      "Resource": [
        "arn:aws:secretsmanager:<AWS_REGION>:<ACCOUNT_ID>:secret:m2-master/github-token*"
      ]
    },
    {
      "Sid": "M2MasterEfsClientAccess",
      "Effect": "Allow",
      "Action": [
        "elasticfilesystem:ClientMount",
        "elasticfilesystem:ClientWrite"
      ],
      "Resource": "arn:aws:elasticfilesystem:<AWS_REGION>:<ACCOUNT_ID>:file-system/<EFS_ID>"
    }
  ]
}
```
*(Add `kms:Decrypt` for your CMK ARN if using a customer-managed KMS key for Secrets Manager or EFS.)*

## 3. AWS Secrets Manager Integration
Create secret `m2-master/production-env` (or custom `M2_AWS_MASTER_SECRET_NAME`) in AWS Secrets Manager containing JSON keys:
```json
{
  "M2_VAULT_MASTER_KEY": "<cryptographically-random-32+-char-passphrase>",
  "M2_MASTER_API_SIGNING_SECRET": "<cryptographically-random-64-hex-signing-key>",
  "M2_VAULT_OWNER_PASSWORD": "<strong-super-admin-passphrase>"
}
```
On startup (`server.ts`), when `M2_USE_AWS_SECRETS_MANAGER=true`, `hydrateMasterSecretsFromAwsSecretsManager()` loads these keys into server memory without logging or overwriting explicit env variables. Startup fails closed if any required production key is missing.

## 4. Required Elastic Beanstalk Environment Properties
Set in **Elastic Beanstalk -> Configuration -> Updates, monitoring, and logging / Software**:
- `NODE_ENV=production`
- `M2_REQUIRE_HTTPS=true`
- `M2_PERMANENT_API_BASE_URL=https://<your-custom-api-domain>` *(never `*.run.app` or preview URLs)*
- `M2_ALLOWED_CORS_ORIGINS=https://<authorized-admin-origins>` *(never `*`)*
- `M2_VAULT_DIR=/mnt/efs/m2_vault`
- `M2_EFS_FILE_SYSTEM_ID=<fs-xxxxxxxx>`
- `M2_USE_AWS_SECRETS_MANAGER=true`
- `M2_AWS_MASTER_SECRET_NAME=m2-master/production-env`
- `AWS_REGION=<your-eb-region>`

## 5. Permanent HTTPS Domain, ACM Certificate & ALB Configuration
1. **ACM Certificate:** Issue & DNS-validate a public TLS certificate in **AWS Certificate Manager (ACM)** in the exact region of the Elastic Beanstalk environment.
2. **ALB HTTPS (`443`) Listener:** Configure Application Load Balancer port `443` (`HTTPS`) with the ACM certificate forwarding to default process port `8080` (`HTTP`), and add an HTTP (`80`) -> HTTPS (`443`) redirect rule (`301`).
3. **Health Check:** Target `/api/m2-master/health` expecting HTTP `200` (pre-configured in `.ebextensions/02_alb_health_and_process.config`).
4. **Route 53 / DNS:** Point your permanent domain (`A` Alias / `CNAME`) to the Elastic Beanstalk ALB DNS name.
