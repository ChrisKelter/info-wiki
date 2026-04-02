import {ContentType} from './contentType';

export class Content {
  id: number;
  name: string;
  type: ContentType;
  approved: boolean;
  downloadable: boolean;
}
