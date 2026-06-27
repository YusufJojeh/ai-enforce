import { DecisionEffect } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";

export class OverrideAppealDto {
  @IsEnum(DecisionEffect)
  newResult: DecisionEffect;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsNotEmpty()
  actor: string;
}
