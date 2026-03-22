export type InfraDatabase = "mysql" | "postgres" | "mongodb" | "none";
export type InfraRedis = "redis" | "none";
export type InfraRabbitMq = "rabbitmq" | "none";

export type InfraStackChoices = {
  database: InfraDatabase;
  redis: InfraRedis;
  rabbitmq: InfraRabbitMq;
};

export function hasAnyInfraService(choices: InfraStackChoices): boolean {
  return (
    choices.database !== "none" ||
    choices.redis !== "none" ||
    choices.rabbitmq !== "none"
  );
}

export function generateInfraDockerFiles(
  projectSlug: string,
  choices: InfraStackChoices
): { composeYaml: string; envExample: string } {
  const services: string[] = [];
  const volumes: string[] = [];
  const envLines: string[] = [
    `# Projeto: ${projectSlug}`,
    `# Gerado por devkit infra generate`,
    "",
  ];

  if (choices.database === "mysql") {
    volumes.push("  mysql_data:");
    services.push(`  mysql:
    image: mysql:8
    container_name: ${projectSlug}_mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: \${MYSQL_ROOT_PASSWORD:-root}
      MYSQL_DATABASE: \${MYSQL_DATABASE:-app}
      MYSQL_USER: \${MYSQL_USER:-app}
      MYSQL_PASSWORD: \${MYSQL_PASSWORD:-app}
    ports:
      - "\${MYSQL_PORT:-3306}:3306"
    volumes:
      - mysql_data:/var/lib/mysql`);
    envLines.push(
      "MYSQL_ROOT_PASSWORD=root",
      "MYSQL_DATABASE=app",
      "MYSQL_USER=app",
      "MYSQL_PASSWORD=app",
      "MYSQL_PORT=3306",
      ""
    );
  }

  if (choices.database === "postgres") {
    volumes.push("  postgres_data:");
    services.push(`  postgres:
    image: postgres:16-alpine
    container_name: ${projectSlug}_postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: \${POSTGRES_USER:-postgres}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:-postgres}
      POSTGRES_DB: \${POSTGRES_DB:-app}
    ports:
      - "\${POSTGRES_PORT:-5432}:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data`);
    envLines.push(
      "POSTGRES_USER=postgres",
      "POSTGRES_PASSWORD=postgres",
      "POSTGRES_DB=app",
      "POSTGRES_PORT=5432",
      ""
    );
  }

  if (choices.database === "mongodb") {
    volumes.push("  mongo_data:");
    services.push(`  mongo:
    image: mongo:7
    container_name: ${projectSlug}_mongo
    restart: unless-stopped
    ports:
      - "\${MONGO_PORT:-27017}:27017"
    volumes:
      - mongo_data:/data/db
    environment:
      MONGO_INITDB_ROOT_USERNAME: \${MONGO_INITDB_ROOT_USERNAME:-root}
      MONGO_INITDB_ROOT_PASSWORD: \${MONGO_INITDB_ROOT_PASSWORD:-root}`);
    envLines.push(
      "MONGO_PORT=27017",
      "MONGO_INITDB_ROOT_USERNAME=root",
      "MONGO_INITDB_ROOT_PASSWORD=root",
      ""
    );
  }

  if (choices.redis === "redis") {
    volumes.push("  redis_data:");
    services.push(`  redis:
    image: redis:7-alpine
    container_name: ${projectSlug}_redis
    restart: unless-stopped
    ports:
      - "\${REDIS_PORT:-6379}:6379"
    volumes:
      - redis_data:/data`);
    envLines.push("REDIS_PORT=6379", "REDIS_URL=redis://localhost:6379", "");
  }

  if (choices.rabbitmq === "rabbitmq") {
    volumes.push("  rabbitmq_data:");
    services.push(`  rabbitmq:
    image: rabbitmq:3-management
    container_name: ${projectSlug}_rabbitmq
    restart: unless-stopped
    ports:
      - "\${RABBITMQ_PORT:-5672}:5672"
      - "\${RABBITMQ_MANAGEMENT_PORT:-15672}:15672"
    environment:
      RABBITMQ_DEFAULT_USER: \${RABBITMQ_DEFAULT_USER:-guest}
      RABBITMQ_DEFAULT_PASS: \${RABBITMQ_DEFAULT_PASS:-guest}
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq`);
    envLines.push(
      "RABBITMQ_PORT=5672",
      "RABBITMQ_MANAGEMENT_PORT=15672",
      "RABBITMQ_DEFAULT_USER=guest",
      "RABBITMQ_DEFAULT_PASS=guest",
      "RABBITMQ_URL=amqp://guest:guest@localhost:5672",
      ""
    );
  }

  const uniqueVolumes = [...new Set(volumes)];

  const composeYaml = `# Gerado por devkit infra generate — ${projectSlug}
name: ${projectSlug}_infra

services:
${services.join("\n\n")}

volumes:
${uniqueVolumes.join("\n")}
`;

  const envExample = envLines.join("\n").trimEnd() + "\n";

  return { composeYaml, envExample };
}
