import { Injectable, NotFoundException } from "@nestjs/common";
import { PolicyStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class PolicyService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.policy.findMany({
      include: { rules: { orderBy: { priority: "asc" } } },
      orderBy: { version: "desc" },
    });
  }

  async findActive() {
    const policy = await this.prisma.policy.findFirst({
      where: { status: PolicyStatus.active },
      include: { rules: { orderBy: { priority: "asc" } } },
      orderBy: { version: "desc" },
    });
    if (!policy) throw new NotFoundException("No active policy is configured.");
    return policy;
  }

  async findOne(id: string) {
    const policy = await this.prisma.policy.findUnique({
      where: { id },
      include: { rules: { orderBy: { priority: "asc" } } },
    });
    if (!policy) throw new NotFoundException(`Policy ${id} was not found.`);
    return policy;
  }
}
