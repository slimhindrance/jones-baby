# Baby Raffle Frontend - AWS Deployment Guide

## Prerequisites

1. **AWS Account** with appropriate permissions
2. **AWS CLI** configured with your credentials
3. **Node.js 18+** and npm/yarn

## AWS Resources Setup

### 1. DynamoDB Table

Create the DynamoDB table using the provided script:

```bash
# Set environment variables
export AWS_REGION=us-east-1
export DYNAMODB_TABLE_NAME=baby-raffle-predictions

# Install dependencies
npm install

# Create the table
npm run create-table
```

Or manually create via AWS Console:
- Table name: `baby-raffle-predictions`
- Partition key: `id` (String)
- Billing mode: On-demand
- Global Secondary Indexes:
  - `EmailIndex` (Partition key: `email`)
  - `SubmissionDateIndex` (Partition key: `submittedAt`)

### 2. IAM Role for Amplify

Create an IAM role with the following policy for Amplify to access DynamoDB:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:GetItem",
        "dynamodb:UpdateItem",
        "dynamodb:Scan",
        "dynamodb:Query"
      ],
      "Resource": [
        "arn:aws:dynamodb:*:*:table/baby-raffle-predictions",
        "arn:aws:dynamodb:*:*:table/baby-raffle-predictions/index/*"
      ]
    }
  ]
}
```

## AWS Amplify Deployment

### 1. Connect Repository

1. Go to AWS Amplify Console
2. Choose "New app" → "Host web app"
3. Connect your Git repository

### 2. Environment Variables

In Amplify Console → App Settings → Environment Variables, add:

```
NEXT_PUBLIC_AWS_REGION=us-east-1
NEXT_PUBLIC_DYNAMODB_TABLE_NAME=baby-raffle-predictions
```

Note: AWS Amplify doesn't allow environment variables with `AWS_` prefix for security reasons.

### 3. Build Settings

The `amplify.yml` file is already configured. Amplify will automatically:
- Install dependencies
- Build the Next.js app in standalone mode
- Deploy the static assets

### 4. Service Role

1. In Amplify Console → App Settings → General
2. Edit "Service role"
3. Attach the IAM role created earlier

### 5. Deploy

Once configured, Amplify will automatically deploy on every Git push.

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your AWS credentials
   ```

3. **Create DynamoDB table:**
   ```bash
   npm run create-table
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Access admin interface:**
   - Navigate to `/admin` for the approval dashboard
   - No authentication implemented (add as needed)

## Features

### User Flow
1. **Home** (`/`) - Landing page with raffle information
2. **Register** (`/register`) - User registration form
3. **Betting** (`/betting`) - Prediction form submission
4. **Confirmation** (`/confirmation`) - Submission confirmation with approval status

### Admin Flow
- **Admin Dashboard** (`/admin`) - View and approve/reject entries
- Toggle approval status for payment verification
- View all submission details

### Data Model
```typescript
interface RafflePrediction {
  id: string              // UUID
  name: string            // User's full name
  email: string           // Contact email
  phone: string           // Contact phone
  birthDate: string       // Predicted birth date
  birthTime: string       // Predicted birth time
  weight: string          // Predicted weight
  length: string          // Predicted length
  headCircumference: string // Predicted head circumference
  gender: string          // Predicted gender
  eyeColor: string        // Predicted eye color
  hairColor: string       // Predicted hair color
  looksLike: string       // Family resemblance prediction
  approved: boolean       // Admin approval status
  submittedAt: string     // Submission timestamp
  updatedAt?: string      // Last update timestamp
}
```

## Security Considerations

1. **Admin Authentication**: Currently no auth on `/admin` - implement as needed
2. **Rate Limiting**: Consider adding rate limiting to API endpoints
3. **Data Validation**: Server-side validation implemented
4. **CORS**: Configure as needed for production domain

## Cost Optimization

1. **DynamoDB**: Uses on-demand billing mode
2. **Amplify**: Includes build minutes and bandwidth
3. **Next.js**: Standalone mode reduces deployment size

## Monitoring

1. **Amplify Logs**: Available in Amplify Console
2. **DynamoDB Metrics**: Available in CloudWatch
3. **API Errors**: Check browser console and network tabs

## Troubleshooting

### Common Issues

1. **DynamoDB Access Denied**
   - Check IAM role permissions
   - Verify environment variables

2. **Build Failures**
   - Check Node.js version (18+ required)
   - Verify all dependencies in package.json

3. **API Endpoints Not Working**
   - Ensure Next.js API routes are in correct `/app/api/` directory
   - Check environment variables are set in Amplify

### Debug Steps

1. Check Amplify build logs
2. Verify DynamoDB table exists and is accessible
3. Test API endpoints locally first
4. Check browser console for client-side errors