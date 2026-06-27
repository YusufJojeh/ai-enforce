import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from "@nestjs/common";
import { AppealService } from "./appeal.service";
import { CreateAppealDto } from "./dto/create-appeal.dto";
import { OverrideAppealDto } from "./dto/override-appeal.dto";

@Controller("appeals")
export class AppealController {
  constructor(private readonly appeals: AppealService) {}

  @Get()
  findAll() {
    return this.appeals.findAll();
  }

  @Post()
  create(@Body() dto: CreateAppealDto) {
    return this.appeals.create(dto);
  }

  @Post(":id/override")
  override(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: OverrideAppealDto,
  ) {
    return this.appeals.override(id, dto);
  }
}
