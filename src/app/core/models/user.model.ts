export interface Address {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
}

export interface Company {
    name: string;
}

export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    address?: Address;
    company?: Company;
}

export interface FilterCriteria {
    firstName: string;
    lastName: string;
    email: string;
    department: string;
}