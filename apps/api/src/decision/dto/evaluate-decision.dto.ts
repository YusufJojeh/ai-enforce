import { Type } from "class-transformer";
import {
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";

export class EvaluateDecisionDto {
  @IsString()
  @IsNotEmpty()
  subjectId: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  riskScore: number;

  @IsOptional()
  @IsObject()
  signals?: Record<string, unknown>;
}
