import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should register both personal loan calculator custom elements', () => {
    expect(customElements.get('react-loan-calculator')).toBeDefined();
    expect(customElements.get('mitosis-loan-calculator')).toBeDefined();
  });

  it('should render Shadow DOM calculators for both React+Lit and Mitosis->Lit', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 30));

    const compiled = fixture.nativeElement as HTMLElement;
    const reactEl = compiled.querySelector('react-loan-calculator') as HTMLElement & {
      updateComplete?: Promise<boolean>;
    };
    const mitosisEl = compiled.querySelector('mitosis-loan-calculator') as HTMLElement & {
      updateComplete?: Promise<boolean>;
    };

    expect(reactEl).toBeTruthy();
    expect(mitosisEl).toBeTruthy();

    if (reactEl.updateComplete) await reactEl.updateComplete;
    if (mitosisEl.updateComplete) await mitosisEl.updateComplete;
    await new Promise((r) => setTimeout(r, 30));

    expect(reactEl.shadowRoot?.textContent).toContain('Estimated Monthly EMI');
    expect(mitosisEl.shadowRoot?.textContent).toContain('Estimated Monthly EMI');
    expect(reactEl.shadowRoot?.querySelector('svg')).toBeTruthy();
    expect(mitosisEl.shadowRoot?.querySelector('svg')).toBeTruthy();
  });

  it('should receive loan-apply CustomEvent from Mitosis Shadow DOM CTA click', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 30));

    const compiled = fixture.nativeElement as HTMLElement;
    const mitosisEl = compiled.querySelector('mitosis-loan-calculator')!;
    const ctaBtn = mitosisEl.shadowRoot?.querySelector('.cta-btn') as HTMLButtonElement | null;
    expect(ctaBtn).toBeTruthy();

    ctaBtn!.click();
    fixture.detectChanges();

    const bannerText = compiled.querySelector('.apply-banner')?.textContent ?? '';
    expect(bannerText).toContain('mitosis-lit');
    expect(bannerText).toContain('5,00,000');
  });

  it('should receive loan-apply CustomEvent from React+Lit Shadow DOM CTA click', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 30));

    const compiled = fixture.nativeElement as HTMLElement;
    const reactEl = compiled.querySelector('react-loan-calculator')!;
    const ctaBtn = reactEl.shadowRoot?.querySelector('.cta-btn') as HTMLButtonElement | null;
    expect(ctaBtn).toBeTruthy();

    ctaBtn!.click();
    fixture.detectChanges();

    const bannerText = compiled.querySelector('.apply-banner')?.textContent ?? '';
    expect(bannerText).toContain('react-lit');
    expect(bannerText).toContain('5,00,000');
  });
});
