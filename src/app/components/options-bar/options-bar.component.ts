import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
    EngineSelectConfig,
    EngineToggleConfig,
    LanguageOption,
    ObfuscationOptions,
    ObfuscatorType
} from '../../models/obfuscator.interface';
import { SUPPORTED_LANGUAGES } from '../../models/language-config';
import { CustomSelectComponent, SelectOption } from '../custom-select/custom-select.component';

@Component({
    selector: 'app-options-bar',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        CustomSelectComponent
    ],
    templateUrl: './options-bar.component.html',
    styleUrl: './options-bar.component.css'
})
export class OptionsBarComponent {
    readonly engines = input<LanguageOption[]>(SUPPORTED_LANGUAGES);
    readonly selectedEngine = input.required<ObfuscatorType>();
    readonly options = input.required<ObfuscationOptions>();

    readonly engineChange = output<ObfuscatorType>();
    readonly optionsChange = output<ObfuscationOptions>();
    readonly clearAll = output<void>();

    readonly activeEngineConfig = computed<LanguageOption | null>(() =>
        this.engines().find(e => e.id === this.selectedEngine()) ?? null
    );

    readonly engineSelectOptions = computed<SelectOption[]>(() =>
        this.engines().map(opt => ({
            value: opt.id,
            label: opt.label,
            disabled: opt.disabled
        }))
    );

    readonly activeSelects = computed<EngineSelectConfig[]>(() =>
        this.activeEngineConfig()?.selects ?? []
    );

    readonly activeToggles = computed<EngineToggleConfig[]>(() =>
        this.activeEngineConfig()?.toggles ?? []
    );

    onEngineChange(engine: string): void {
        this.engineChange.emit(engine as ObfuscatorType);
    }

    getSelectValue(config: EngineSelectConfig): string {
        const value = this.options()[config.key];
        return typeof value === 'string' ? value : config.defaultValue;
    }

    onSelectChange(key: string, value: string): void {
        this.optionsChange.emit({
            ...this.options(),
            [key]: value
        });
    }

    getToggleValue(config: EngineToggleConfig): boolean {
        const value = this.options()[config.key];
        return typeof value === 'boolean' ? value : config.defaultValue;
    }

    onToggleChange(key: string, value: boolean): void {
        this.optionsChange.emit({
            ...this.options(),
            [key]: value
        });
    }
}
