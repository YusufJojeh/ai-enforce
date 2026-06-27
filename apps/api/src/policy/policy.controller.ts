import { Controller, Get, Param, ParseUUIDPipe } from "@nestjs/common";
import { PolicyService } from "./policy.service";

@Controller("policies")
export class PolicyController {
  constructor(private readonly policies: PolicyService) {}

  @Get()
  findAll() {
    return this.policies.findAll();
  }

  @Get("active")
  findActive() {
    return this.policies.findActive();
  }

  @Get(":id")
  findOne(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.policies.findOne(id);
  }
}
