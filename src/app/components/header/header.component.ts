import { Component, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivacyModalComponent } from '../privacy-modal/privacy-modal.component';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule, PrivacyModalComponent],
    templateUrl: './header.component.html',
    styleUrl: './header.component.css'
})
export class HeaderComponent {
    readonly privacyModal = viewChild.required(PrivacyModalComponent);

    openPrivacyPolicy(): void {
        this.privacyModal().openModal();
    }
}
