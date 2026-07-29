import { IsEnum, IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';
import { Category, ContactMethod } from '@prisma/client';

export class CreateComplaintDto {
  @IsEnum(Category, { message: 'Category must be SOFTWARE_HARDWARE, INTERNET, E_OFFICE, or OTHER' })
  @IsNotEmpty({ message: 'Category is required' })
  category: Category;

  @IsString({ message: 'Room number must be a string' })
  @IsNotEmpty({ message: 'Room number is required' })
  roomNo: string;

  @IsString({ message: 'Block must be a string' })
  @IsNotEmpty({ message: 'Block is required' })
  block: string;

  @IsInt({ message: 'Rank must be an integer' })
  @Min(19, { message: 'Rank must be between 19 and 22' })
  @Max(22, { message: 'Rank must be between 19 and 22' })
  @IsNotEmpty({ message: 'Rank is required' })
  rank: number;

  @IsEnum(ContactMethod, { message: 'Contact method must be PTCL or INTERCOMM' })
  @IsNotEmpty({ message: 'Contact method is required' })
  contactMethod: ContactMethod;

  @IsString({ message: 'Contact number must be a string' })
  @IsNotEmpty({ message: 'Contact number is required' })
  contactNumber: string;
}
