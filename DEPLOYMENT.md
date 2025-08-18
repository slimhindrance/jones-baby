# Baby Raffle App - Deployment Guide

## Prerequisites

- Docker and Docker Compose installed
- Azure CLI installed and configured
- Azure Container Registry (ACR) set up
- Domain name configured (optional)

## Environment Variables

Create a `.env.local` file with the following variables:

\`\`\`env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Site Configuration
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=https://your-domain.com

# Database (if using Neon as backup)
NEON_NEON_DATABASE_URL=your-neon-database-url
\`\`\`

## Local Development with Docker

1. Build and run the application:
\`\`\`bash
docker-compose up --build
\`\`\`

2. Access the application at `http://localhost:3000`

## Azure Deployment

### Option 1: Azure Container Instances (Recommended for small-scale)

1. Build and push the Docker image:
\`\`\`bash
# Build the image
docker build -t baby-raffle-app .

# Tag for Azure Container Registry
docker tag baby-raffle-app your-registry.azurecr.io/baby-raffle-app:latest

# Push to ACR
docker push your-registry.azurecr.io/baby-raffle-app:latest
\`\`\`

2. Deploy using Azure CLI:
\`\`\`bash
az container create --resource-group your-resource-group --file azure-container-instances.yml
\`\`\`

### Option 2: Azure App Service

1. Create an Azure App Service:
\`\`\`bash
az webapp create --resource-group your-resource-group --plan your-app-service-plan --name baby-raffle-app --deployment-container-image-name your-registry.azurecr.io/baby-raffle-app:latest
\`\`\`

2. Configure environment variables in the Azure portal or via CLI.

### Option 3: Azure Kubernetes Service (For high-scale)

1. Create AKS cluster and deploy using Kubernetes manifests.

## SSL/HTTPS Setup

1. Obtain SSL certificates (Let's Encrypt recommended)
2. Update `nginx.conf` with your certificate paths
3. Ensure your domain points to the Azure public IP

## Database Setup

1. Run the SQL scripts in the `scripts/` folder in your Supabase dashboard
2. Ensure Row Level Security policies are enabled
3. Test the database connection

## Monitoring and Maintenance

- Health check endpoint: `/api/health`
- Monitor logs via Azure portal or Docker logs
- Set up Azure Application Insights for detailed monitoring
- Configure automated backups for your database

## Scaling Considerations

- Use Azure Load Balancer for multiple instances
- Consider Azure CDN for static assets
- Implement Redis for session management if needed
- Monitor performance and scale resources accordingly

## Security Checklist

- [ ] Environment variables are properly secured
- [ ] SSL certificates are valid and auto-renewing
- [ ] Database access is restricted
- [ ] Security headers are configured
- [ ] Regular security updates are applied
- [ ] Backup and disaster recovery plan is in place

## Troubleshooting

Common issues and solutions:

1. **Container won't start**: Check environment variables and logs
2. **Database connection issues**: Verify Supabase configuration
3. **SSL certificate problems**: Check certificate paths and permissions
4. **Performance issues**: Monitor resource usage and scale accordingly

For support, check the application logs and Azure monitoring tools.
