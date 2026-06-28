import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { FormControl } from '@angular/forms';

import { UserService } from '../../../core/services/user.service';
import { User, FilterCriteria } from '../../../core/models/user.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FilterPopupComponent } from '../filter-popup/filter-popup.component';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit, OnDestroy{

  displayedColumns: string[] = ['id', 'firstName', 'lastName', 'email', 'department', 'actions'];
  dataSource = new MatTableDataSource<User>([]);
  searchControl = new FormControl('');

  isLoading = false;
  errorMessage = '';
  activeFilters: Partial<FilterCriteria> = {};
  pageSizeOptions = [10, 25, 50, 100];

  private allUsers: User[] = [];
  private destroy$ = new Subject<void>();

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private userService: UserService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.setupSearch();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;

    // Custom sort for nested/mapped fields
    this.dataSource.sortingDataAccessor = (user: User, property: string) => {
      switch (property) {
        case 'firstName': return user.firstName.toLowerCase();
        case 'lastName': return user.lastName.toLowerCase();
        case 'email': return user.email.toLowerCase();
        case 'department': return user.department.toLowerCase();
        default: return (user as any)[property];
      }
    };
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (users) => {
          this.allUsers = users;
          this.applyFilters();
          this.isLoading = false;
        },
        error: (err) => {
          this.errorMessage = err.message;
          this.isLoading = false;
        }
      });
  }

  setupSearch(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => this.applyFilters());
  }

  applyFilters(): void {
    let filtered = [...this.allUsers];
    const search = (this.searchControl.value || '').toLowerCase().trim();

    // Global search
    if (search) {
      filtered = filtered.filter(u =>
        u.firstName.toLowerCase().includes(search) ||
        u.lastName.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        u.department.toLowerCase().includes(search) ||
        String(u.id).includes(search)
      );
    }

    // Column-level filters
    if (this.activeFilters.firstName) {
      filtered = filtered.filter(u =>
        u.firstName.toLowerCase().includes(this.activeFilters.firstName!.toLowerCase())
      );
    }
    if (this.activeFilters.lastName) {
      filtered = filtered.filter(u =>
        u.lastName.toLowerCase().includes(this.activeFilters.lastName!.toLowerCase())
      );
    }
    if (this.activeFilters.email) {
      filtered = filtered.filter(u =>
        u.email.toLowerCase().includes(this.activeFilters.email!.toLowerCase())
      );
    }
    if (this.activeFilters.department) {
      filtered = filtered.filter(u =>
        u.department.toLowerCase().includes(this.activeFilters.department!.toLowerCase())
      );
    }

    this.dataSource.data = filtered;
  }

  openFilterPopup(): void {
    const dialogRef = this.dialog.open(FilterPopupComponent, {
      width: '420px',
      data: { ...this.activeFilters }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result !== undefined) {
        this.activeFilters = result;
        this.applyFilters();
      }
    });
  }

  get activeFilterCount(): number {
    return Object.values(this.activeFilters).filter(v => v && v.trim()).length;
  }

  get activeFilterChips(): { key: string; label: string; value: string }[] {
    const labels: Record<string, string> = {
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Email',
      department: 'Department'
    };
    return Object.entries(this.activeFilters)
      .filter(([, v]) => v && v.trim())
      .map(([k, v]) => ({ key: k, label: labels[k], value: v! }));
  }

  removeFilter(key: string): void {
    this.activeFilters = { ...this.activeFilters, [key]: '' };
    this.applyFilters();
  }

  clearAllFilters(): void {
    this.activeFilters = {};
    this.searchControl.setValue('');
    this.applyFilters();
  }

  editUser(id: number): void {
    this.router.navigate(['/users/edit', id]);
  }

  confirmDelete(user: User): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Delete User',
        message: `Are you sure you want to delete ${user.firstName} ${user.lastName}?`
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) this.deleteUser(user);
    });
  }

  private deleteUser(user: User): void {
    this.userService.deleteUser(user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.allUsers = this.allUsers.filter(u => u.id !== user.id);
          this.applyFilters();
          this.showSnackBar(`${user.firstName} ${user.lastName} deleted.`, 'snack-success');
        },
        error: (err) => this.showSnackBar(err.message, 'snack-error')
      });
  }

  private showSnackBar(message: string, cssClass: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [cssClass],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

}
