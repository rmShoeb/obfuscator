import { Injectable, signal, computed } from '@angular/core';
import { ObfuscationResult, ObfuscatorType, TokenMapping } from '../models/obfuscator.interface';
import {
    SqlDialect,
    SqlImportResult,
    SqlObfuscationOptions,
    ISqlObfuscatorEngine,
    DEFAULT_SQL_OPTIONS,
    DEFAULT_SQL_DIALECT,
    SUPPORTED_SQL_DIALECTS,
    SqlDialectInfo
} from '../models/sql-obfuscator.model';
import {
    BaseSqlEngine,
    AnsiSqlEngine,
    MySqlEngine,
    PostgresSqlEngine,
    TSqlEngine,
    OracleSqlEngine,
    SqliteEngine
} from './dialects';

@Injectable({
    providedIn: 'root'
})
export class SqlObfuscatorService implements ISqlObfuscatorEngine {
    readonly id = ObfuscatorType.SQL;
    readonly name = 'SQL Obfuscator';
    readonly description = 'Bi-directional dialect-aware SQL masking for schemas, identifiers, and string literals.';

    // Registered Flavor Engines
    private readonly engines: Record<SqlDialect, BaseSqlEngine> = {
        ansi: new AnsiSqlEngine(),
        mysql: new MySqlEngine(),
        postgres: new PostgresSqlEngine(),
        tsql: new TSqlEngine(),
        oracle: new OracleSqlEngine(),
        sqlite: new SqliteEngine()
    };

    // Active Dialect Signal (Default is ANSI SQL)
    readonly currentDialect = signal<SqlDialect>(DEFAULT_SQL_DIALECT);
    readonly supportedDialects = signal<SqlDialectInfo[]>(SUPPORTED_SQL_DIALECTS);

    // Active Engine
    readonly activeEngine = computed(() => this.engines[this.currentDialect()]);

    // Reactive Mappings
    private readonly mappingsSignal = signal<TokenMapping[]>([]);
    readonly mappings = computed(() => this.mappingsSignal());
    readonly totalMappedTokens = computed(() => this.mappingsSignal().reduce((sum, m) => sum + m.count, 0));

    constructor() {}

    /**
     * Switch active SQL Flavor
     */
    setDialect(dialect: SqlDialect): void {
        if (this.engines[dialect] && this.currentDialect() !== dialect) {
            this.currentDialect.set(dialect);
            this.updateMappingsSignal();
        }
    }

    obfuscate(input: string, options?: SqlObfuscationOptions): ObfuscationResult {
        const opts = options ?? { ...DEFAULT_SQL_OPTIONS, dialect: this.currentDialect() };
        const result = this.activeEngine().obfuscate(input, opts);
        this.updateMappingsSignal();
        return result;
    }

    deobfuscate(obfuscatedInput: string): string {
        return this.activeEngine().deobfuscate(obfuscatedInput);
    }

    getMappings(): TokenMapping[] {
        return this.activeEngine().getMappings();
    }

    exportMappings(engine: ObfuscatorType = ObfuscatorType.SQL): string {
        return this.activeEngine().exportMappings(engine);
    }

    importMappings(jsonStr: string, expectedEngine: ObfuscatorType = ObfuscatorType.SQL): SqlImportResult {
        if (!jsonStr || jsonStr.trim() === '') {
            return { success: false, count: 0, error: 'JSON content is empty.' };
        }

        let parsed: any;
        try {
            parsed = JSON.parse(jsonStr);
        } catch (err: any) {
            return { success: false, count: 0, error: `JSON Parse Error: ${err.message || err}` };
        }

        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return {
                success: false,
                count: 0,
                error: 'Invalid JSON format. Expected a mapping object with "engine" and "mappings".'
            };
        }

        if (typeof parsed.engine !== 'string' || !parsed.engine.trim()) {
            return {
                success: false,
                count: 0,
                error: 'JSON payload missing valid "engine" field.'
            };
        }

        const detectedEngine = parsed.engine.trim().toLowerCase() as ObfuscatorType;
        const validEngines = Object.values(ObfuscatorType);
        if (!validEngines.includes(detectedEngine)) {
            return {
                success: false,
                count: 0,
                error: `Unsupported engine "${parsed.engine}" in mapping JSON.`
            };
        }

        if (detectedEngine !== expectedEngine) {
            return {
                success: false,
                count: 0,
                error: `Engine mismatch: file is for "${detectedEngine}", but "${expectedEngine}" is currently selected.`
            };
        }

        let targetDialect: SqlDialect | undefined;
        if (detectedEngine === ObfuscatorType.SQL) {
            if (typeof parsed.dialect !== 'string' || !parsed.dialect.trim()) {
                return {
                    success: false,
                    count: 0,
                    error: 'SQL mapping JSON must include a valid "dialect" field.'
                };
            }
            const candidate = parsed.dialect.trim().toLowerCase() as SqlDialect;
            if (!this.engines[candidate]) {
                return {
                    success: false,
                    count: 0,
                    error: `Invalid SQL dialect "${parsed.dialect}". Supported dialects: ${Object.keys(this.engines).join(', ')}.`
                };
            }
            targetDialect = candidate;
        } else if (parsed.dialect !== undefined) {
            return {
                success: false,
                count: 0,
                error: `Invalid mapping JSON: "dialect" should only be included when engine is "${ObfuscatorType.SQL}".`
            };
        }

        if (!Array.isArray(parsed.mappings)) {
            return { success: false, count: 0, error: 'JSON payload missing valid "mappings" list.' };
        }

        // Switch dialect only after all validation checks pass
        if (targetDialect && this.currentDialect() !== targetDialect) {
            this.currentDialect.set(targetDialect);
        }

        const res = this.activeEngine().importMappings(jsonStr, expectedEngine);
        this.updateMappingsSignal();
        return res;
    }

    clearMappings(): void {
        this.activeEngine().clearMappings();
        this.updateMappingsSignal();
    }

    private updateMappingsSignal(): void {
        this.mappingsSignal.set(this.activeEngine().getMappings());
    }
}
