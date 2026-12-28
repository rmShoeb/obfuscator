import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-privacy-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './privacy-modal.component.html',
    styleUrl: './privacy-modal.component.css'
})
export class PrivacyModalComponent {
    readonly isModalOpen = signal<boolean>(false);

    openModal(): void {
        this.isModalOpen.set(true);
    }

    closeModal(): void {
        this.isModalOpen.set(false);
    }
}
