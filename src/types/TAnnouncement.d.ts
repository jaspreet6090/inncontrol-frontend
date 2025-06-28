type TAnnouncement = {
  _id: string;
  title: string;
  message: string;
  propertyId: string;
  recipients: {
    _id: string;
    name: string;
    email: string;
  }[];
  channels: ("email" | "sms" | "in-app")[];
  attachments: string[];
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  scheduledAt?: string | null;
  metadata?: {
    templateId: string;
    sentCount: number;
    extra: Record<string, string>;
  };
  __v?: number;
};
