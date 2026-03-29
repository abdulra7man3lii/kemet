export interface WhatsAppAccount {
    id: number;
    phoneNumber: string;
    displayName: string | null;
    apiKey: string;
    phoneId: string;
    businessAccountId: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    organizationId: number;
}

export interface WhatsAppTemplate {
    id: number;
    name: string;
    language: string;
    category: string;
    components: any;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    organizationId: number;
    accounts?: { id: number }[];
}

export interface WhatsAppMessageLog {
    id: number;
    metaMessageId: string | null;
    status: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
    errorCode: string | null;
    errorMessage: string | null;
    campaignId: number;
    accountId: number;
    recipientId: number;
    createdAt: string;
    updatedAt: string;
    recipient?: {
        name: string | null;
        phone: string | null;
    };
}

export interface WhatsAppCampaign {
    id: number;
    name: string;
    status: 'DRAFT' | 'SCHEDULED' | 'SENDING' | 'COMPLETED' | 'FAILED' | 'PAUSED';
    batchSettings: any;
    scheduledAt: string | null;
    startedAt: string | null;
    completedAt: string | null;
    organizationId: number;
    createdById: number;
    listId: number;
    templateId: number | null;
    templateName: string | null;
    createdAt: string;
    updatedAt: string;
    totalRecipients?: number;
    stats?: {
        SENT: number;
        DELIVERED: number;
        READ: number;
        FAILED: number;
    };
    errorList?: string[];
    senderAccounts?: { phoneNumber: string; displayName: string | null }[];
    template?: WhatsAppTemplate;
    list?: { name: string };
    logs?: WhatsAppMessageLog[];
}
