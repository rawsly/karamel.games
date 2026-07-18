export const cloudProviderIds = ['aws', 'gcp'] as const

export type CloudProviderId = (typeof cloudProviderIds)[number]

export const cloudCategoryIds = [
  'compute',
  'serverless',
  'containers',
  'object-storage',
  'relational-databases',
  'nosql',
  'networking',
  'messaging',
  'security',
  'observability',
] as const

export type CloudCategoryId = (typeof cloudCategoryIds)[number]

export type CloudRelationship =
  'close' | 'overlap' | 'different' | 'no-direct-match'

export type CloudServiceReference = Readonly<{
  name: string
  docsUrl: string
}>

export type CloudCategory = Readonly<{
  id: CloudCategoryId
  relationship: CloudRelationship
  icons: Readonly<Record<CloudProviderId, string>>
  services: Readonly<Record<CloudProviderId, readonly CloudServiceReference[]>>
}>

export const cloudCatalog: readonly CloudCategory[] = [
  {
    id: 'compute',
    relationship: 'close',
    icons: { aws: awsComputeIcon, gcp: gcpComputeIcon },
    services: {
      aws: [
        { name: 'Amazon EC2', docsUrl: 'https://docs.aws.amazon.com/ec2/' },
        {
          name: 'EC2 Auto Scaling',
          docsUrl:
            'https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html',
        },
        { name: 'Amazon EBS', docsUrl: 'https://docs.aws.amazon.com/ebs/' },
      ],
      gcp: [
        {
          name: 'Compute Engine',
          docsUrl: 'https://cloud.google.com/compute/docs',
        },
        {
          name: 'Managed instance groups',
          docsUrl: 'https://cloud.google.com/compute/docs/instance-groups',
        },
        {
          name: 'Hyperdisk',
          docsUrl: 'https://cloud.google.com/compute/docs/disks/hyperdisks',
        },
      ],
    },
  },
  {
    id: 'serverless',
    relationship: 'close',
    icons: { aws: awsServerlessIcon, gcp: gcpServerlessIcon },
    services: {
      aws: [
        {
          name: 'AWS Lambda',
          docsUrl: 'https://docs.aws.amazon.com/lambda/',
        },
        {
          name: 'AWS Step Functions',
          docsUrl: 'https://docs.aws.amazon.com/step-functions/',
        },
      ],
      gcp: [
        {
          name: 'Cloud Run functions',
          docsUrl: 'https://cloud.google.com/functions/docs',
        },
        {
          name: 'Workflows',
          docsUrl: 'https://cloud.google.com/workflows/docs',
        },
      ],
    },
  },
  {
    id: 'containers',
    relationship: 'overlap',
    icons: { aws: awsContainersIcon, gcp: gcpContainersIcon },
    services: {
      aws: [
        { name: 'Amazon ECS', docsUrl: 'https://docs.aws.amazon.com/ecs/' },
        { name: 'Amazon EKS', docsUrl: 'https://docs.aws.amazon.com/eks/' },
        {
          name: 'AWS Fargate',
          docsUrl:
            'https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html',
        },
        { name: 'Amazon ECR', docsUrl: 'https://docs.aws.amazon.com/ecr/' },
      ],
      gcp: [
        {
          name: 'Google Kubernetes Engine',
          docsUrl: 'https://cloud.google.com/kubernetes-engine/docs',
        },
        {
          name: 'GKE Autopilot',
          docsUrl:
            'https://cloud.google.com/kubernetes-engine/docs/concepts/autopilot-overview',
        },
        { name: 'Cloud Run', docsUrl: 'https://cloud.google.com/run/docs' },
        {
          name: 'Artifact Registry',
          docsUrl: 'https://cloud.google.com/artifact-registry/docs',
        },
      ],
    },
  },
  {
    id: 'object-storage',
    relationship: 'close',
    icons: { aws: awsStorageIcon, gcp: gcpStorageIcon },
    services: {
      aws: [{ name: 'Amazon S3', docsUrl: 'https://docs.aws.amazon.com/s3/' }],
      gcp: [
        {
          name: 'Cloud Storage',
          docsUrl: 'https://cloud.google.com/storage/docs',
        },
      ],
    },
  },
  {
    id: 'relational-databases',
    relationship: 'overlap',
    icons: { aws: awsDatabasesIcon, gcp: gcpDatabasesIcon },
    services: {
      aws: [
        { name: 'Amazon RDS', docsUrl: 'https://docs.aws.amazon.com/rds/' },
        {
          name: 'Amazon Aurora',
          docsUrl:
            'https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/',
        },
      ],
      gcp: [
        { name: 'Cloud SQL', docsUrl: 'https://cloud.google.com/sql/docs' },
        {
          name: 'AlloyDB',
          docsUrl: 'https://cloud.google.com/alloydb/docs',
        },
        {
          name: 'Spanner',
          docsUrl: 'https://cloud.google.com/spanner/docs',
        },
      ],
    },
  },
  {
    id: 'nosql',
    relationship: 'different',
    icons: { aws: awsDatabasesIcon, gcp: gcpDatabasesIcon },
    services: {
      aws: [
        {
          name: 'Amazon DynamoDB',
          docsUrl: 'https://docs.aws.amazon.com/dynamodb/',
        },
        {
          name: 'Amazon DocumentDB',
          docsUrl: 'https://docs.aws.amazon.com/documentdb/',
        },
      ],
      gcp: [
        {
          name: 'Firestore',
          docsUrl: 'https://cloud.google.com/firestore/docs',
        },
        {
          name: 'Bigtable',
          docsUrl: 'https://cloud.google.com/bigtable/docs',
        },
      ],
    },
  },
  {
    id: 'networking',
    relationship: 'close',
    icons: { aws: awsNetworkingIcon, gcp: gcpNetworkingIcon },
    services: {
      aws: [
        { name: 'Amazon VPC', docsUrl: 'https://docs.aws.amazon.com/vpc/' },
        {
          name: 'Elastic Load Balancing',
          docsUrl: 'https://docs.aws.amazon.com/elasticloadbalancing/',
        },
        {
          name: 'Amazon API Gateway',
          docsUrl: 'https://docs.aws.amazon.com/apigateway/',
        },
        {
          name: 'Amazon Route 53',
          docsUrl: 'https://docs.aws.amazon.com/route53/',
        },
        {
          name: 'Amazon CloudFront',
          docsUrl: 'https://docs.aws.amazon.com/cloudfront/',
        },
      ],
      gcp: [
        {
          name: 'Virtual Private Cloud',
          docsUrl: 'https://cloud.google.com/vpc/docs',
        },
        {
          name: 'Cloud Load Balancing',
          docsUrl: 'https://cloud.google.com/load-balancing/docs',
        },
        {
          name: 'API Gateway',
          docsUrl: 'https://cloud.google.com/api-gateway/docs',
        },
        { name: 'Cloud DNS', docsUrl: 'https://cloud.google.com/dns/docs' },
        { name: 'Cloud CDN', docsUrl: 'https://cloud.google.com/cdn/docs' },
      ],
    },
  },
  {
    id: 'messaging',
    relationship: 'overlap',
    icons: { aws: awsMessagingIcon, gcp: gcpMessagingIcon },
    services: {
      aws: [
        { name: 'Amazon SQS', docsUrl: 'https://docs.aws.amazon.com/sqs/' },
        { name: 'Amazon SNS', docsUrl: 'https://docs.aws.amazon.com/sns/' },
        {
          name: 'Amazon EventBridge',
          docsUrl: 'https://docs.aws.amazon.com/eventbridge/',
        },
      ],
      gcp: [
        {
          name: 'Cloud Tasks',
          docsUrl: 'https://cloud.google.com/tasks/docs',
        },
        { name: 'Pub/Sub', docsUrl: 'https://cloud.google.com/pubsub/docs' },
        {
          name: 'Eventarc',
          docsUrl: 'https://cloud.google.com/eventarc/docs',
        },
      ],
    },
  },
  {
    id: 'security',
    relationship: 'overlap',
    icons: { aws: awsSecurityIcon, gcp: gcpSecurityIcon },
    services: {
      aws: [
        { name: 'AWS IAM', docsUrl: 'https://docs.aws.amazon.com/iam/' },
        {
          name: 'IAM Identity Center',
          docsUrl: 'https://docs.aws.amazon.com/singlesignon/',
        },
        { name: 'AWS KMS', docsUrl: 'https://docs.aws.amazon.com/kms/' },
        {
          name: 'AWS Secrets Manager',
          docsUrl: 'https://docs.aws.amazon.com/secretsmanager/',
        },
      ],
      gcp: [
        { name: 'Cloud IAM', docsUrl: 'https://cloud.google.com/iam/docs' },
        {
          name: 'Cloud Identity',
          docsUrl: 'https://cloud.google.com/identity/docs',
        },
        { name: 'Cloud KMS', docsUrl: 'https://cloud.google.com/kms/docs' },
        {
          name: 'Secret Manager',
          docsUrl: 'https://cloud.google.com/secret-manager/docs',
        },
      ],
    },
  },
  {
    id: 'observability',
    relationship: 'close',
    icons: { aws: awsObservabilityIcon, gcp: gcpObservabilityIcon },
    services: {
      aws: [
        {
          name: 'Amazon CloudWatch',
          docsUrl: 'https://docs.aws.amazon.com/cloudwatch/',
        },
        {
          name: 'AWS CloudTrail',
          docsUrl: 'https://docs.aws.amazon.com/cloudtrail/',
        },
        {
          name: 'CloudWatch Application Signals',
          docsUrl:
            'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Application-Signals.html',
        },
      ],
      gcp: [
        {
          name: 'Cloud Monitoring',
          docsUrl: 'https://cloud.google.com/monitoring/docs',
        },
        {
          name: 'Cloud Logging',
          docsUrl: 'https://cloud.google.com/logging/docs',
        },
        {
          name: 'Cloud Audit Logs',
          docsUrl: 'https://cloud.google.com/logging/docs/audit',
        },
        { name: 'Cloud Trace', docsUrl: 'https://cloud.google.com/trace/docs' },
      ],
    },
  },
]

export function getCloudCategory(id: CloudCategoryId): CloudCategory {
  const category = cloudCatalog.find((candidate) => candidate.id === id)

  if (!category) throw new Error(`Unknown cloud category: ${id}`)

  return category
}

export function isCloudCategoryId(
  value: string | null,
): value is CloudCategoryId {
  return cloudCategoryIds.some((id) => id === value)
}

export function isCloudProviderId(
  value: string | null,
): value is CloudProviderId {
  return cloudProviderIds.some((id) => id === value)
}
import awsMessagingIcon from '../../assets/cloud-icons/aws/Arch-Category_Application-Integration_64.svg'
import awsComputeIcon from '../../assets/cloud-icons/aws/Arch-Category_Compute_64.svg'
import awsContainersIcon from '../../assets/cloud-icons/aws/Arch-Category_Containers_64.svg'
import awsDatabasesIcon from '../../assets/cloud-icons/aws/Arch-Category_Databases_64.svg'
import awsObservabilityIcon from '../../assets/cloud-icons/aws/Arch-Category_Management-Tools_64.svg'
import awsNetworkingIcon from '../../assets/cloud-icons/aws/Arch-Category_Networking-Content-Delivery_64.svg'
import awsSecurityIcon from '../../assets/cloud-icons/aws/Arch-Category_Security-Identity_64.svg'
import awsServerlessIcon from '../../assets/cloud-icons/aws/Arch-Category_Serverless_64.svg'
import awsStorageIcon from '../../assets/cloud-icons/aws/Arch-Category_Storage_64.svg'
import gcpComputeIcon from '../../assets/cloud-icons/gcp/Compute-512-color.svg'
import gcpContainersIcon from '../../assets/cloud-icons/gcp/Containers-512-color.svg'
import gcpDatabasesIcon from '../../assets/cloud-icons/gcp/Databases-512-color.svg'
import gcpMessagingIcon from '../../assets/cloud-icons/gcp/IntegrationServices-512-color.svg'
import gcpNetworkingIcon from '../../assets/cloud-icons/gcp/Networking-512-color-rgb.svg'
import gcpObservabilityIcon from '../../assets/cloud-icons/gcp/Observability-512-color.svg'
import gcpSecurityIcon from '../../assets/cloud-icons/gcp/SecurityIdentity-512-color.svg'
import gcpServerlessIcon from '../../assets/cloud-icons/gcp/ServerlessComputing-512-color.svg'
import gcpStorageIcon from '../../assets/cloud-icons/gcp/Storage-512-color.svg'
