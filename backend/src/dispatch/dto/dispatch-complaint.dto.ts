import { IsNotEmpty, IsString } from 'class-validator';

export class DispatchComplaintDto {
  @IsString({ message: 'dispatchedTo must be a string' })
  @IsNotEmpty({ message: 'dispatchedTo is required' })
  dispatchedTo: string;
}
