import { IsNotEmpty, IsString, IsUUID } from "class-validator";

export class CreateAppealDto {
  @IsUUID()
  decisionId: string;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsString()
  @IsNotEmpty()
  createdBy: string;
}
