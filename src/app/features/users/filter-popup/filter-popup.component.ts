import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FilterCriteria } from '../../../core/models/user.model';

@Component({
  selector: 'app-filter-popup',
  templateUrl: './filter-popup.component.html',
  styleUrls: ['./filter-popup.component.css']
})
export class FilterPopupComponent implements OnInit {
  filterForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<FilterPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Partial<FilterCriteria>
  ) {}

  ngOnInit(): void {
    // Pre-populate form with any active filters passed in
    this.filterForm = this.fb.group({
      firstName:  [this.data.firstName  || ''],
      lastName:   [this.data.lastName   || ''],
      email:      [this.data.email      || ''],
      department: [this.data.department || '']
    });
  }

  get hasValues(): boolean {
    return Object.values(this.filterForm.value).some((v: any) => v && v.trim());
  }

  apply(): void {
    // Trim all values before passing back
    const trimmed: Partial<FilterCriteria> = {};
    Object.entries(this.filterForm.value).forEach(([k, v]) => {
      trimmed[k as keyof FilterCriteria] = (v as string).trim();
    });
    this.dialogRef.close(trimmed);
  }

  reset(): void {
    this.filterForm.reset({
      firstName: '',
      lastName: '',
      email: '',
      department: ''
    });
  }

  cancel(): void {
    // Pass undefined so the list knows not to update filters
    this.dialogRef.close(undefined);
  }

}
