import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.css']
})
export class UserFormComponent implements OnInit, OnDestroy {
  userForm!: FormGroup;
  isEditMode = false;
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  userId!: number;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.buildForm();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.userId = +id;
      this.loadUser(this.userId);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private buildForm(): void {
    this.userForm = this.fb.group({
      firstName: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-Z\s'-]+$/)
      ]],
      lastName: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-Z\s'-]+$/)
      ]],
      email: ['', [
        Validators.required,
        Validators.email,
        Validators.maxLength(100)
      ]],
      department: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100)
      ]],
      phone: ['', [
        Validators.pattern(/^[+]?[\d\s\-().]{7,20}$/)
      ]],
      website: ['', [
        Validators.pattern(/^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/)
      ]]
    });
  }

  private loadUser(id: number): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getUserById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (user: User) => {
          this.userForm.patchValue({
            firstName:  user.firstName,
            lastName:   user.lastName,
            email:      user.email,
            department: user.department,
            phone:      (user as any).phone || '',
            website:    (user as any).website || ''
          });
          this.isLoading = false;
        },
        error: (err) => {
          this.errorMessage = err.message;
          this.isLoading = false;
        }
      });
  }

  // Convenience getters for cleaner template access
  get f(): { [key: string]: AbstractControl } {
    return this.userForm.controls;
  }

  getError(field: string): string {
    const control = this.f[field];
    if (!control || !control.touched || !control.errors) return '';

    if (control.errors['required'])   return `${this.fieldLabel(field)} is required.`;
    if (control.errors['minlength'])  return `Minimum ${control.errors['minlength'].requiredLength} characters.`;
    if (control.errors['maxlength'])  return `Maximum ${control.errors['maxlength'].requiredLength} characters.`;
    if (control.errors['email'])      return 'Enter a valid email address.';
    if (control.errors['pattern'])    return this.patternMessage(field);

    return 'Invalid value.';
  }

  private fieldLabel(field: string): string {
    const labels: Record<string, string> = {
      firstName:  'First name',
      lastName:   'Last name',
      email:      'Email',
      department: 'Department',
      phone:      'Phone',
      website:    'Website'
    };
    return labels[field] || field;
  }

  private patternMessage(field: string): string {
    const messages: Record<string, string> = {
      firstName:  'Only letters, spaces, hyphens and apostrophes allowed.',
      lastName:   'Only letters, spaces, hyphens and apostrophes allowed.',
      phone:      'Enter a valid phone number.',
      website:    'Enter a valid URL (e.g. https://example.com).'
    };
    return messages[field] || 'Invalid format.';
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const payload = this.userForm.value;

    const request$ = this.isEditMode
      ? this.userService.updateUser(this.userId, payload)
      : this.userService.createUser(payload);

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        const msg = this.isEditMode
          ? 'User updated successfully.'
          : 'User added successfully.';
        this.snackBar.open(msg, 'Close', {
          duration: 3000,
          panelClass: ['snack-success'],
          horizontalPosition: 'end',
          verticalPosition: 'top'
        });
        this.router.navigate(['/users']);
      },
      error: (err) => {
        this.errorMessage = err.message;
        this.isSaving = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/users']);
  }

}
