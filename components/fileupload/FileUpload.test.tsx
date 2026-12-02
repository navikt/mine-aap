import { fireEvent } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { Vedlegg } from 'components/FileUploadInnsending/FileInputInnsending';
import type { FormError } from 'components/FormErrorSummary/FormErrorSummary';
import { FormErrorSummary } from 'components/FormErrorSummary/FormErrorSummary';
import { FileUpload } from 'components/fileupload/FileUpload';
import type { VedleggType } from 'lib/types/types';
import { setFocus } from 'lib/utils/dom';
import { render, screen } from 'lib/utils/test/customRender';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { v4 as uuidV4 } from 'uuid';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import createFetchMock from 'vitest-fetch-mock';

const fetchMock = createFetchMock(vi);
fetchMock.enableMocks();
const filnavn1 = 'fil1.pdf';
const filnavn2 = 'fil2.pdf';
const fileOne: File = new File(['fil en'], filnavn1, {
  type: 'application/pdf',
});
const fileTwo: File = new File(['fil to'], filnavn2, {
  type: 'application/pdf',
});
describe('FileUpload', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
    vi.mocked(useParams).mockReturnValue({ locale: 'nb' });
  });

  const user = userEvent.setup();

  it('skal vise suksessmelding når man sender inn ettersendelse', async () => {
    mockUploadFile();
    render(<Filopplastning krav={'OMSORG'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    expect(await screen.findByText(filnavn1)).toBeVisible();
    await user.selectOptions(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` }), 'Kategori 1');
    const sendInnKnapp = screen.getByRole('button', { name: 'Send inn' });
    expect(sendInnKnapp).toBeVisible();
    await user.click(sendInnKnapp);
    expect(
      await screen.findByText(
        'Takk! Dokumentasjonen er nå sendt inn! Har du flere dokumenter du ønsker å sende, kan du laste de opp under "Annen dokumentasjon".'
      )
    ).toBeVisible();
  });

  it('skal la brukeren velge kategori uavhengig for hver fil', async () => {
    mockUploadFile();
    render(<Filopplastning krav={'ANNET'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    mockUploadFile();
    await user.upload(screen.getByTestId('fileinput'), fileTwo);

    const kategoriForFilEn = screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` });
    const kategoriForFilTo = screen.getByRole('combobox', { name: `Kategori for ${filnavn2}` });
    await user.selectOptions(kategoriForFilEn, 'Kategori 2');
    await user.selectOptions(kategoriForFilTo, 'Kategori 3');

    expect(kategoriForFilEn).toHaveValue('Kategori 2');
    expect(kategoriForFilTo).toHaveValue('Kategori 3');
  });

  it('skal bevare kategorivalg når en ny fil lastes opp', async () => {
    mockUploadFile();
    render(<Filopplastning krav={'ANNET'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);

    const kategoriForFilEn = screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` });
    await user.selectOptions(kategoriForFilEn, 'Kategori 1');
    mockUploadFile();
    await user.upload(screen.getByTestId('fileinput'), fileTwo);

    expect(kategoriForFilEn).toHaveValue('Kategori 1');
    expect(screen.getByRole('combobox', { name: `Kategori for ${filnavn2}` })).toHaveValue('');
  });

  it('skal fjerne kategorivalg når filen slettes', async () => {
    const filId = uuidV4();
    fetchMock.mockResponseOnce(JSON.stringify({ filId }), { status: 200 });
    fetchMock.mockResponseOnce('', { status: 200 });
    render(<Filopplastning krav={'ANNET'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.selectOptions(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` }), 'Kategori 1');

    await user.click(screen.getByTestId('slett-knapp'));

    expect(screen.queryByRole('combobox', { name: `Kategori for ${filnavn1}` })).not.toBeInTheDocument();
    expect(screen.queryByText(filnavn1)).not.toBeInTheDocument();

    fetchMock.mockResponseOnce(JSON.stringify({ filId }), { status: 200 });
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    expect(await screen.findByRole('combobox', { name: `Kategori for ${filnavn1}` })).toHaveValue('');
  });

  it('skal starte med tomt kategorivalg etter en vellykket innsending', async () => {
    const filId = uuidV4();
    fetchMock.mockResponseOnce(JSON.stringify({ filId }), { status: 200 });
    render(<Filopplastning krav={'ANNET'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.selectOptions(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` }), 'Kategori 2');
    await user.click(screen.getByRole('button', { name: 'Send inn' }));

    await screen.findByText(
      'Takk! Dokumentasjonen er nå sendt inn! Har du flere dokumenter du ønsker å sende, kan du laste de opp over.'
    );
    fetchMock.mockResponseOnce(JSON.stringify({ filId }), { status: 200 });
    await user.upload(screen.getByTestId('fileinput'), fileTwo);

    expect(await screen.findByRole('combobox', { name: `Kategori for ${filnavn2}` })).toHaveValue('');
    expect(screen.getByText(filnavn2)).toBeVisible();
  });

  it('skal ikke vise kategorivelger for en fil med opplastingsfeil', async () => {
    fetchMock.mockResponseOnce(JSON.stringify({}), { status: 500 });
    render(<Filopplastning krav={'ANNET'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);

    expect(await screen.findByText(filnavn1)).toBeVisible();
    expect(screen.queryByRole('combobox', { name: `Kategori for ${filnavn1}` })).not.toBeInTheDocument();
  });

  it('skal ikke sende valgt kategori i innsendingens payload', async () => {
    const filId = mockUploadFile();
    render(<Filopplastning krav={'UTLAND'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.selectOptions(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` }), 'Kategori 3');
    await user.click(screen.getByRole('button', { name: 'Send inn' }));

    const requestBody = fetchMock.mock.calls[fetchMock.mock.calls.length - 1]?.[1]?.body;
    expect(JSON.parse(String(requestBody))).toEqual({
      totalFileSize: fileOne.size,
      ettersendteVedlegg: [{ vedleggType: 'UTLAND', ettersending: [filId] }],
    });
  });

  it('skal stoppe innsending uten kategori, vise inline-feil og unngå duplikate oppsummeringsfeil', async () => {
    const fileId = mockUploadFile();
    const addError = vi.fn();
    const setErrorSummaryFocus = vi.fn();
    render(<Filopplastning krav="ANNET" addError={addError} setErrorSummaryFocus={setErrorSummaryFocus} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);

    const categorySelect = screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` });
    expect(categorySelect).toHaveAttribute('id', `kategori-ANNET-${fileId}`);
    expect(categorySelect).toHaveAttribute('aria-required', 'true');
    expect(categorySelect).toHaveValue('');

    const sendButton = screen.getByRole('button', { name: 'Send inn' });
    await user.click(sendButton);

    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/ettersendelseinnsending/send/'))).toBe(
      false
    );
    expect(categorySelect).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Du må velge en kategori.')).toBeVisible();
    expect(
      addError.mock.calls
        .flatMap(([errors]) => errors)
        .filter((error) => error.message?.startsWith('Velg kategori for'))
    ).toHaveLength(1);
    expect(addError).toHaveBeenCalledWith([
      { path: `kategori-ANNET-${fileId}`, id: fileId, message: `Velg kategori for ${filnavn1}.` },
    ]);
    expect(setErrorSummaryFocus).toHaveBeenCalledTimes(1);

    await user.click(sendButton);

    expect(
      addError.mock.calls
        .flatMap(([errors]) => errors)
        .filter((error) => error.message?.startsWith('Velg kategori for'))
    ).toHaveLength(1);
    expect(setErrorSummaryFocus).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/ettersendelseinnsending/send/'))).toBe(
      false
    );
  });

  it('skal kreve kategori for alle filer og fjerne oppsummeringsfeil når alle er valgt før ny innsending', async () => {
    mockUploadFile();
    const secondFileId = mockUploadFile();
    const setErrorSummaryFocus = vi.fn();
    render(<FilopplastningMedOppsummering krav="ANNET" setErrorSummaryFocus={setErrorSummaryFocus} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.upload(screen.getByTestId('fileinput'), fileTwo);
    await user.selectOptions(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` }), 'Kategori 2');

    await user.click(screen.getByRole('button', { name: 'Send inn' }));

    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/ettersendelseinnsending/send/'))).toBe(
      false
    );
    expect(screen.getByText(`Velg kategori for ${filnavn2}.`)).toBeVisible();
    expect(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` })).toHaveValue('Kategori 2');
    const categorySelect = screen.getByRole('combobox', { name: `Kategori for ${filnavn2}` });
    expect(categorySelect).toHaveAttribute('id', `kategori-ANNET-${secondFileId}`);
    expect(screen.getByRole('link', { name: `Velg kategori for ${filnavn2}.` })).toHaveAttribute(
      'href',
      `#kategori-ANNET-${secondFileId}`
    );
    const errorSummaryHeading = screen.getByRole('heading', {
      name: 'Du må fikse disse feilene før du kan fortsette:',
    });
    expect(errorSummaryHeading).toHaveFocus();

    expect(screen.queryByText(`Velg kategori for ${filnavn1}.`)).not.toBeInTheDocument();

    fireEvent.change(categorySelect, { target: { value: '' } });
    expect(screen.getByText(`Du må velge en kategori.`)).toBeVisible();
    expect(screen.getByText(`Velg kategori for ${filnavn2}.`)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Send inn' }));
    expect(errorSummaryHeading).toHaveFocus();
    expect(setErrorSummaryFocus).toHaveBeenCalledTimes(2);
    await user.selectOptions(categorySelect, 'Kategori 3');
    expect(categorySelect).toHaveFocus();
    expect(screen.queryByText(`Velg kategori for ${filnavn2}.`)).not.toBeInTheDocument();
    mockUploadFile();
    await user.click(screen.getByRole('button', { name: 'Send inn' }));

    expect(
      await screen.findByText(
        'Takk! Dokumentasjonen er nå sendt inn! Har du flere dokumenter du ønsker å sende, kan du laste de opp over.'
      )
    ).toBeVisible();
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/ettersendelseinnsending/send/'))).toBe(true);
    expect(setErrorSummaryFocus).toHaveBeenCalledTimes(2);
  });

  it('skal fjerne kategorifeilen fra oppsummeringen når filen slettes', async () => {
    mockUploadFile();
    fetchMock.mockResponseOnce('', { status: 200 });
    render(<FilopplastningMedOppsummering krav="ANNET" />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.click(screen.getByRole('button', { name: 'Send inn' }));

    expect(screen.getByText(`Velg kategori for ${filnavn1}.`)).toBeVisible();
    await user.click(screen.getByTestId('slett-knapp'));

    expect(screen.queryByText(`Velg kategori for ${filnavn1}.`)).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: `Kategori for ${filnavn1}` })).not.toBeInTheDocument();
  });

  it('skal ikke legge til kategorifeil for filer med opplastingsfeil', async () => {
    fetchMock.mockResponseOnce(JSON.stringify({}), { status: 500 });
    const addError = vi.fn();
    render(<Filopplastning krav="ANNET" addError={addError} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.click(screen.getByRole('button', { name: 'Send inn' }));

    expect(
      addError.mock.calls.flatMap(([errors]) => errors).some((error) => error.message?.startsWith('Velg kategori for'))
    ).toBe(false);
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/ettersendelseinnsending/send/'))).toBe(
      false
    );
  });

  it('skal ikke vise fileinput etter at ettersendelse er sendt inn dersom krav ikke er ANNET', async () => {
    mockUploadFile();
    render(<Filopplastning krav={'UTLAND'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.selectOptions(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` }), 'Kategori 1');
    const sendInnKnapp = screen.getByRole('button', { name: 'Send inn' });
    await user.click(sendInnKnapp);
    expect(
      await screen.findByText(
        'Takk! Dokumentasjonen er nå sendt inn! Har du flere dokumenter du ønsker å sende, kan du laste de opp under "Annen dokumentasjon".'
      )
    ).toBeVisible();
    expect(screen.queryByTestId('fileinput')).not.toBeInTheDocument();
  });

  it('skal vise fileinput etter at ettersendelse er sendt inn dersom krav er ANNET', async () => {
    mockUploadFile();
    render(<Filopplastning krav={'ANNET'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.selectOptions(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` }), 'Kategori 1');
    const sendInnKnapp = screen.getByRole('button', { name: 'Send inn' });
    await user.click(sendInnKnapp);
    expect(
      await screen.findByText(
        'Takk! Dokumentasjonen er nå sendt inn! Har du flere dokumenter du ønsker å sende, kan du laste de opp over.'
      )
    ).toBeVisible();
    expect(screen.getByTestId('fileinput')).toBeInTheDocument();
  });

  it('send knapp vises først når man har lagt til minst ett dokument', async () => {
    mockUploadFile();
    render(<Filopplastning krav={'ANNET'} />);
    expect(screen.queryByRole('button', { name: 'Send inn' })).not.toBeInTheDocument();
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    expect(screen.getByRole('button', { name: 'Send inn' })).toBeVisible();
  });

  it('send knapp vises ikke når krav ikke er ANNET og filer er lastet opp', async () => {
    mockUploadFile();
    render(<Filopplastning krav={'UTLAND'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.selectOptions(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` }), 'Kategori 1');
    const sendInnKnapp = screen.getByRole('button', { name: 'Send inn' });
    await user.click(sendInnKnapp);
    expect(screen.queryByRole('button', { name: 'Send inn' })).not.toBeInTheDocument();
  });

  it('send knapp vises når krav er ANNET og filer allerede er lastet opp, og det er lagt til nye filer', async () => {
    mockUploadFile();
    render(<Filopplastning krav={'ANNET'} />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.selectOptions(screen.getByRole('combobox', { name: `Kategori for ${filnavn1}` }), 'Kategori 1');
    const sendInnKnapp = screen.getByRole('button', { name: 'Send inn' });
    await user.click(sendInnKnapp);
    expect(
      await screen.findByText(
        'Takk! Dokumentasjonen er nå sendt inn! Har du flere dokumenter du ønsker å sende, kan du laste de opp over.'
      )
    ).toBeVisible();
    expect(screen.getByTestId('fileinput')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send inn' })).not.toBeInTheDocument();
    mockUploadFile();
    await user.upload(screen.getByTestId('fileinput'), fileTwo);
    expect(screen.getByRole('button', { name: 'Send inn' })).toBeVisible();
  });
});

describe('FileUpload - UU', () => {
  it('vitest-axe finner ingen feil', async () => {
    const user = userEvent.setup();
    mockUploadFile();
    const { container } = render(<Filopplastning krav={'ANNET'} />);
    const res = await axe(container);
    expect(res).toHaveNoViolations();

    await user.upload(screen.getByTestId('fileinput'), fileOne);
    mockUploadFile();
    await user.upload(screen.getByTestId('fileinput'), fileTwo);
    const resWithUploadedFiles = await axe(container);
    expect(resWithUploadedFiles).toHaveNoViolations();
  });

  it('vitest-axe finner ingen feil når kategorivalg mangler', async () => {
    const user = userEvent.setup();
    mockUploadFile();
    const { container } = render(<FilopplastningMedOppsummering krav="ANNET" />);
    await user.upload(screen.getByTestId('fileinput'), fileOne);
    await user.click(screen.getByRole('button', { name: 'Send inn' }));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

type FilopplastningProps = {
  krav: VedleggType;
  addError?: (errors: FormError[]) => void;
  deleteError?: (vedlegg: Vedlegg) => void;
  setErrorSummaryFocus?: () => void;
  onSuccess?: (krav: VedleggType) => void;
};

const Filopplastning = ({
  krav,
  addError = vi.fn(),
  deleteError = vi.fn(),
  setErrorSummaryFocus = vi.fn(),
  onSuccess = vi.fn(),
}: FilopplastningProps) => (
  <FileUpload
    krav={krav}
    addError={addError}
    deleteError={deleteError}
    setErrorSummaryFocus={setErrorSummaryFocus}
    onSuccess={onSuccess}
  />
);

const FilopplastningMedOppsummering = ({
  krav,
  setErrorSummaryFocus = vi.fn(),
}: Pick<FilopplastningProps, 'krav' | 'setErrorSummaryFocus'>) => {
  const [errors, setErrors] = useState<FormError[]>([]);
  const errorSummaryId = 'form-error-summary-test';

  return (
    <>
      <FormErrorSummary id={errorSummaryId} errors={errors} />
      <FileUpload
        krav={krav}
        addError={(newErrors) => setErrors((currentErrors) => [...currentErrors, ...newErrors])}
        deleteError={(vedlegg) =>
          setErrors((currentErrors) => currentErrors.filter((error) => error.id !== vedlegg.vedleggId))
        }
        setErrorSummaryFocus={() => {
          setFocus(errorSummaryId);
          setErrorSummaryFocus();
        }}
        onSuccess={vi.fn()}
      />
    </>
  );
};
function mockUploadFile() {
  const filId = uuidV4();
  fetchMock.mockResponseOnce(JSON.stringify({ filId }), { status: 200 });
  return filId;
}
