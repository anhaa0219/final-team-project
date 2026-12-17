import { LegalPage } from '@/components/LegalPage';

const CONTACT_URL = 'https://www.instagram.com/jolooch.pro';

/** User data deletion instructions (required by Facebook Login). */
export function DataDeletion() {
  return (
    <LegalPage title="Өгөгдөл устгах заавар" updated="2026-12-17">
      <p>
        jolooch.pro дээрх бүртгэл болон түүнтэй холбоотой бүх мэдээллээ (нэр, имэйл, профайл зураг,
        сургалтын явц) устгуулах боломжтой.
      </p>

      <h2>Устгуулах алхам</h2>
      <ul>
        <li>
          Instagram <a href={CONTACT_URL}>@jolooch.pro</a> хаягаар &ldquo;Бүртгэл устгах&rdquo; гэж
          мессеж бичнэ.
        </li>
        <li>Нэвтэрсэн имэйл хаягаа мессеждээ бичнэ.</li>
        <li>
          Бид 7 хоногийн дотор бүртгэл болон сургалтын явцыг устгаад, устгасныг мессежээр мэдэгдэнэ.
        </li>
      </ul>

      <h2>Facebook-ийн холболтыг салгах</h2>
      <p>
        Facebook дээр <b>Тохиргоо → Апп ба вэбсайт</b> хэсэгт орж &ldquo;Jolooch Login&rdquo;-ийг
        устгавал Facebook бидэнд мэдээлэл өгөхөө зогсооно.
      </p>

      <h2>Хадгалагдах мэдээлэл</h2>
      <p>
        Хуулийн дагуу төлбөрийн гүйлгээний бүртгэлийг (дүн, огноо) нягтлан бодох бүртгэлд
        шаардлагатай хугацаанд хадгална. Түүнийг таны нэр, имэйлтэй холбохгүй.
      </p>
    </LegalPage>
  );
}
