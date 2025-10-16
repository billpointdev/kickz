import { UserDocument } from '../../modules/user/schema/user.schema';

export interface ILoginResponse {
  accessToken: string;
  user: UserDocument;
}
