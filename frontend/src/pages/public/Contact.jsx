import ContactForm from '../../components/public/ContactForm';
import Card from '../../components/ui/Card';

export default function Contact() {
    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <h1 className="text-3xl font-bold text-slate-900">Hubungi Kami</h1>
            <Card title="Kirim Pesan">
                <ContactForm />
            </Card>
        </div>
    );
}
