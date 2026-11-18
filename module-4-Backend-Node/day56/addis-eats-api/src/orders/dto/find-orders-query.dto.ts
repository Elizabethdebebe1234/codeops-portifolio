import { Type } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsOptional,
  Max,
  Min,
} from "class-validator";
import { AREAS } from "../order.types";
import type { Area, OrderStatus } from "../order.types";

export class FindOrdersQuery {
  @IsOptional()
  @IsIn(["PENDING", "PREPARING", "READY", "ON_THE_WAY", "DELIVERED"])
  status?: OrderStatus;

  @IsOptional()
  @IsIn(AREAS)
  area?: Area;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 10;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset = 0;

  @IsOptional()
  @IsIn(["asc", "desc"])
  sort: "asc" | "desc" = "asc";
}