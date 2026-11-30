import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { HomePage } from './home-page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the public landing page when not authenticated', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Smarter Vehicle Maintenance');
    expect(fixture.nativeElement.textContent).not.toContain('Sample dashboard data');
  });

  it('shows maintenance information when authenticated', () => {
    const encode = (value: object): string =>
      btoa(JSON.stringify(value)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    component.auth.setSession(
      `${encode({ alg: 'none' })}.${encode({ firstName: 'Alex' })}.signature`
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Welcome, Alex');
    expect(fixture.nativeElement.textContent).toContain('Upcoming maintenance');
    expect(fixture.nativeElement.textContent).not.toContain('Smarter Vehicle Maintenance');
  });
});
