import { HUserDocument } from 'src/DB/Models/user.model';

export interface AppRequest extends Request {
  user: HUserDocument;
}
