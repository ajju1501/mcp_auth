import 'dotenv/config';
export declare const config: {
    readonly port: number;
    readonly scalekit: {
        readonly envUrl: string;
        readonly clientId: string;
        readonly clientSecret: string;
        readonly expectedAudience: string;
        readonly protectedResourceMetadata: string;
    };
    readonly loginRadius: {
        readonly apiKey: string;
        readonly apiSecret: string;
        readonly apiBase: string;
    };
};
export declare function validateConfig(): void;
