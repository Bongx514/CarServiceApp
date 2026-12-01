import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { AuthServices } from '../../services/auth.services';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    TestBed.inject(AuthServices).logout();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggles the responsive navigation menu', () => {
    const auth = TestBed.inject(AuthServices);
    auth.setSession(`header.${btoa(JSON.stringify({ username: 'driver' }))}.signature`);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-controls="primary-navigation"]'
    );

    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(component.menuOpen()).toBe(true);
  });

  it('keeps guest login and registration actions on the right without a center nav', () => {
    const layout: HTMLElement = fixture.nativeElement.querySelector('.navbar-layout');

    expect(layout.querySelector('#primary-navigation')).toBeNull();
    expect(layout.querySelector('a[routerLink="/login"]')?.textContent).toContain('Login');
    expect(layout.querySelector('a[routerLink="/register"]')?.textContent).toContain('Register');
    expect(layout.querySelector('.navbar-actions')?.textContent).toContain('Login');
    expect(layout.querySelector('.navbar-actions')?.textContent).toContain('Register');
  });

  it('opens the account sidebar from the user button', () => {
    const auth = TestBed.inject(AuthServices);
    auth.setSession(`header.${btoa(JSON.stringify({ username: 'driver' }))}.signature`);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-controls="user-sidebar"]'
    );
    expect(button).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.navbar-layout').textContent).not.toContain('driver');

    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('#user-sidebar').getAttribute('aria-hidden')).toBe('false');
    expect(fixture.nativeElement.querySelector('#user-sidebar').textContent).toContain('driver');
  });

  it('logs out and navigates to the home page', () => {
    const auth = TestBed.inject(AuthServices);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    auth.setSession(`header.${btoa(JSON.stringify({ username: 'driver' }))}.signature`);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button[aria-controls="user-sidebar"]').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.user-sidebar-logout').click();
    fixture.detectChanges();

    expect(auth.isAuthenticated()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith('/');
  });
});
