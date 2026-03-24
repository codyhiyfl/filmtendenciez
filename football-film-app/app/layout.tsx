export const metadata = {
  title: 'Football Film Tendency App',
  description: 'Upload film, tag plays, and generate team tendency reports.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'Arial, Helvetica, sans-serif', background: '#f8fafc' }}>
        {children}
      </body>
    </html>
  );
}
