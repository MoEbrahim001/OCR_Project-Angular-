import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

import { CreateUpdateRecordDto, OcrService } from '../services/ocr.service';
import{RecordFormComponent,RecordValue} from '../record-form/record-form.component';
@Component({
  selector: 'app-record-create',
  standalone: true,
  imports: [RecordFormComponent],
  template: `
    <app-record-form
      #form
      (save)="onSave($event, form)"
      (cancel)="onCancel()"
    ></app-record-form>
  `
})
export class RecordCreateComponent {
  private readonly ocr = inject(OcrService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private saving = false;

  onSave(value: RecordValue, form: RecordFormComponent): void {
    if (this.saving) {
      return;
    }

    const dto: CreateUpdateRecordDto & { governorate?: string } = {
      name: value.name?.trim() ?? '',
      idNumber: value.idNumber ?? '',
      dateOfBirth: value.dateOfBirth || null,
      address: value.address ?? null,
      governorate: value.governorate?.trim() || undefined,
      gender: value.gender ?? null,
      profession: value.occupation ?? null,
      maritalStatus: value.maritalStatus ?? null,
      religion: value.religion ?? null,
      endDate: value.expiryDate?.trim() || null,
      frontImageDataUrl: value.frontImageDataUrl,
      backImageDataUrl: value.backImageDataUrl
    };

    this.saving = true;
    this.ocr.createRecord(dto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          void this.router.navigate(['/records']).then(
            navigated => {
              if (!navigated) {
                form.openError('Record saved. Open Records to see it.');
              }
            },
            () => form.openError('Record saved. Open Records to see it.')
          );
        },
        error: err => {
          this.saving = false;
          form.openError(err?.error?.message ?? 'Save failed.');
        }
      });
  }

  onCancel(): void {
    if (!this.saving) {
      void this.router.navigate(['/records']);
    }
  }
}