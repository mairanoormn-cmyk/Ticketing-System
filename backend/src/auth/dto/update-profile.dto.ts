import { IsOptional, IsString } from 'class-validator';

/**
 * DTO for self-service profile updates.
 * Email, password, and role updates are out of scope for this self-service route
 * (they must go through the Admin's Users module).
 */
export class UpdateProfileDto {
  @IsString({ message: 'Full name must be a string' })
  @IsOptional()
  fullName?: string;

  @IsString({ message: 'Phone number must be a string' })
  @IsOptional()
  phone?: string;
}
