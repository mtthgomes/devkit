import { snakeToKebab, snakeToPascal } from "../utils/feature-name.js";

export function nestFeatureFiles(slug: string): Record<string, string> {
  const kebab = snakeToKebab(slug);
  const pascal = snakeToPascal(slug);

  const domainEntity = `export class ${pascal} {
  // TODO
}
`;

  const repository = `import type { ${pascal} } from '../entities/${kebab}.entity';

export interface ${pascal}Repository {
  findById(id: string): Promise<${pascal} | null>;
}
`;

  const useCase = `import { Injectable } from '@nestjs/common';

@Injectable()
export class Create${pascal}UseCase {
  async execute(): Promise<void> {
    // TODO
  }
}
`;

  const dto = `export class Create${pascal}Dto {
  // TODO
}
`;

  const controller = `import { Body, Controller, Post } from '@nestjs/common';

import { Create${pascal}UseCase } from '../../../application/usecases/${kebab}/create-${kebab}.usecase';
import { Create${pascal}Dto } from '../dtos/create-${kebab}.dto';

@Controller('${kebab}')
export class ${pascal}Controller {
  constructor(private readonly create${pascal}: Create${pascal}UseCase) {}

  @Post()
  create(@Body() _body: Create${pascal}Dto) {
    return this.create${pascal}.execute();
  }
}
`;

  const ormEntity = `import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: '${kebab}' })
export class ${pascal}OrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;
}
`;

  return {
    [`src/domain/entities/${kebab}.entity.ts`]: domainEntity,
    [`src/domain/repositories/${kebab}.repository.ts`]: repository,
    [`src/application/usecases/${kebab}/create-${kebab}.usecase.ts`]: useCase,
    [`src/infra/http/dtos/create-${kebab}.dto.ts`]: dto,
    [`src/infra/http/controllers/${kebab}.controller.ts`]: controller,
    [`src/infra/database/typeorm/entities/${kebab}.orm-entity.ts`]: ormEntity,
  };
}
