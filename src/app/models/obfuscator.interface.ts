export enum ObfuscatorType {
    SQL = 'sql',
    JSON = 'json'
}

export type TokenCategory = 'identifier' | 'string_literal' | 'numeric_literal' | 'comment' | 'keyword';

export type IdentifierSubCategory = 'database' | 'table' | 'column' | 'generic';

export type MappingBadgeTone = 'indigo' | 'cyan' | 'emerald' | 'amber' | 'slate';

export interface MappingBadgeConfig {
    label: string;
    tone: MappingBadgeTone;
}

export interface MappingFilterConfig {
    id: string;
    label: string;
    tone?: MappingBadgeTone;
    match: (mapping: TokenMapping) => boolean;
}

export type MappingColumnType = 'badge' | 'original' | 'arrow' | 'obfuscated' | 'count' | 'text';

export interface MappingColumnConfig {
    key: string;
    header: string;
    type: MappingColumnType;
    align?: 'left' | 'center' | 'right';
    width?: string;
    getValue?: (mapping: TokenMapping) => string | number;
    getBadge?: (mapping: TokenMapping) => MappingBadgeConfig;
}

export interface EngineMappingViewConfig {
    filters: MappingFilterConfig[];
    columns: MappingColumnConfig[];
    searchPlaceholder?: string;
    searchFields?: (mapping: TokenMapping) => string[];
    getTrackKey?: (mapping: TokenMapping) => string;
}

export interface EngineSelectOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}

export interface EngineSelectConfig {
    key: string;
    label: string;
    defaultValue: string;
    minWidth?: string;
    options: EngineSelectOption[];
}

export interface EngineToggleConfig {
    key: string;
    id: string;
    label: string;
    title?: string;
    defaultValue: boolean;
}

export interface LanguageOption {
    id: ObfuscatorType;
    label: string;
    disabled: boolean;
    selects?: EngineSelectConfig[];
    toggles?: EngineToggleConfig[];
    mappingView?: EngineMappingViewConfig;
}

export interface ObfuscationOptions {
    maskLiterals?: boolean;
    maskIdentifiers?: boolean;
    [key: string]: unknown;
}

export interface TokenMapping {
    original: string;
    obfuscated: string;
    category: TokenCategory;
    subCategory?: IdentifierSubCategory;
    count: number;
}

export interface ObfuscationResult {
    resultText: string;
    mappings: TokenMapping[];
    totalTokensMapped: number;
    executionTimeMs: number;
}

export interface ExportedMappingPackage {
    version: string;
    engine: ObfuscatorType;
    exportedAt: string;
    mappings: TokenMapping[];
}

export interface ImportResult {
    success: boolean;
    count: number;
    engine?: ObfuscatorType;
    error?: string;
}

export interface IObfuscatorEngine<
    TOptions extends ObfuscationOptions = ObfuscationOptions,
    TImportResult extends ImportResult = ImportResult
> {
    readonly id: ObfuscatorType;
    readonly name: string;
    readonly description: string;

    obfuscate(input: string, options: TOptions): ObfuscationResult;
    deobfuscate(obfuscatedInput: string): string;
    getMappings(): TokenMapping[];
    exportMappings(): string;
    importMappings(jsonStr: string): TImportResult;
    clearMappings(): void;
}
