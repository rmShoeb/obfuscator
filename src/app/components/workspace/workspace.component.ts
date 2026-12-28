import { Component, computed, signal, inject, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CodePanelComponent } from '../code-panel/code-panel.component';
import { MappingModalComponent } from '../mapping-modal/mapping-modal.component';
import { SqlObfuscatorService } from '../../services/sql-obfuscator.service';
import { SqlObfuscationOptions, DEFAULT_SQL_OPTIONS } from '../../models/sql-obfuscator.model';
import { ObfuscationOptions, ObfuscatorType } from '../../models/obfuscator.interface';
import { OptionsBarComponent } from '../options-bar/options-bar.component';

@Component({
    selector: 'app-workspace',
    standalone: true,
    imports: [
        CommonModule,
        OptionsBarComponent,
        CodePanelComponent,
        MappingModalComponent
    ],
    templateUrl: './workspace.component.html',
    styleUrl: './workspace.component.css'
})
export class WorkspaceComponent {
    private sqlService = inject(SqlObfuscatorService);

    readonly originalCode = signal<string>('');
    readonly obfuscatedCode = signal<string>('');
    readonly selectedEngine = signal<ObfuscatorType>(ObfuscatorType.SQL);

    private readonly sqlOptions = signal<SqlObfuscationOptions>(DEFAULT_SQL_OPTIONS);

    // Keep displayed dialect synced reactively with SqlObfuscatorService (e.g. after JSON import)
    readonly activeOptions = computed<ObfuscationOptions>(() => {
        if (this.selectedEngine() === ObfuscatorType.SQL) {
            return {
                ...this.sqlOptions(),
                dialect: this.sqlService.currentDialect()
            };
        }
        return {};
    });

    mappingModal = viewChild.required(MappingModalComponent);

    readonly activeMappings = computed(() => {
        if (this.selectedEngine() === ObfuscatorType.SQL) {
            return this.sqlService.mappings();
        }
        return [];
    });

    onEngineChange(engine: ObfuscatorType): void {
        this.selectedEngine.set(engine);
    }

    onOptionsChange(options: ObfuscationOptions): void {
        if (this.selectedEngine() === ObfuscatorType.SQL) {
            const sqlOpts = options as SqlObfuscationOptions;
            this.sqlOptions.set(sqlOpts);
            this.sqlService.setDialect(sqlOpts.dialect);
        }
    }

    runObfuscate(): void {
        const raw = this.originalCode();
        if (!raw) return;

        if (this.selectedEngine() === ObfuscatorType.SQL) {
            const res = this.sqlService.obfuscate(raw, this.activeOptions() as SqlObfuscationOptions);
            this.obfuscatedCode.set(res.resultText);
        }
    }

    runDeobfuscate(): void {
        const masked = this.obfuscatedCode();
        if (!masked) return;

        if (this.selectedEngine() === ObfuscatorType.SQL) {
            const restored = this.sqlService.deobfuscate(masked);
            this.originalCode.set(restored);
        }
    }

    onExportMappings(): void {
        try {
            const activeEngine = this.selectedEngine();
            if (activeEngine !== ObfuscatorType.SQL) return;

            const json = this.sqlService.exportMappings(activeEngine);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `obfuscator-${activeEngine}-mappings-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);

            const count = this.activeMappings().length;
            this.mappingModal().setStatus(
                'success',
                `Exported ${count} mapping${count === 1 ? '' : 's'} for engine "${activeEngine.toUpperCase()}".`
            );
        } catch (error) {
            console.error('An error occurred during export:', error);
            this.mappingModal().setStatus('error', 'Failed to export mappings JSON.');
        }
    }

    onImportMappings(content: string): void {
        const activeEngine = this.selectedEngine();
        if (activeEngine !== ObfuscatorType.SQL) return;

        const res = this.sqlService.importMappings(content, activeEngine);
        if (res.success) {
            const details = res.dialect
                ? `${res.engine?.toUpperCase()} / ${res.dialect.toUpperCase()}`
                : `${res.engine?.toUpperCase()}`;
            this.mappingModal().setStatus(
                'success',
                `Imported ${res.count} mapping${res.count === 1 ? '' : 's'} (${details}).`
            );
        } else {
            const errMsg = res.error || 'Failed to import JSON file.';
            console.error(errMsg);
            this.mappingModal().setStatus('error', errMsg);
        }
    }

    onClearMappings(): void {
        if (this.selectedEngine() === ObfuscatorType.SQL) {
            this.sqlService.clearMappings();
        }
    }

    onClearAll(): void {
        this.originalCode.set('');
        this.obfuscatedCode.set('');
        this.onClearMappings();
        // Note: engine & options are NOT reset, preserving user-selected dialect & toggles
    }

    openModal(): void {
        this.mappingModal().openModal();
    }
}
