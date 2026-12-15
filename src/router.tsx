import { createBrowserRouter } from "react-router";
import { GuestOnly, RequireAuth } from "./components/auth/RouteGuards";
import CustomerLayout from "./layouts/CustomerLayout";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import ExamPage from "./pages/exam/ExamPage";
import ReportAnswersPage from "./pages/report/ReportAnswersPage";
import ReportAnalysisPage from "./pages/report/ReportAnalysisPage";
import ReportLayout from "./pages/report/ReportLayout";
import ReportsPage from "./pages/report/ReportsPage";
import ReportSummaryPage from "./pages/report/ReportSummaryPage";
import ReportPendingPage from "./pages/report/ReportPendingPage";
import InstructionsPage from "./pages/InstructionsPage";
import MySchedulesPage from "./pages/MySchedulesPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProfilePage from "./pages/ProfilePage";
import ScheduleDetailPage from "./pages/ScheduleDetailPage";
import SchedulesPage from "./pages/SchedulesPage";
import CheckEmailPage from "./pages/auth/CheckEmailPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";
import HomePage from "./pages/home/HomePage";

// Ringkasan akses:
//   publik      → /  (beranda tamu atau beranda orang tua), /atur-ulang-password, /verifikasi-email
//   tamu saja   → /masuk, /daftar, /cek-email, /lupa-password (GuestOnly)
//   wajib login → /jadwal, /jadwal-saya, /rapor, /profil, /ubah-password (RequireAuth)
// Guard di frontend hanya untuk UX; hak akses data tetap ditegakkan backend (auth:sanctum, role:customer).
export const router = createBrowserRouter([
    {
        path: "/",
        element: <CustomerLayout />,
        children: [
            { index: true, element: <HomePage /> },

            // Auth (WC-01, WC-02, WC-04, WC-05)
            {
                element: <GuestOnly />,
                children: [
                    { path: "masuk", element: <LoginPage /> },
                    { path: "daftar", element: <RegisterPage /> },
                    { path: "cek-email", element: <CheckEmailPage /> },
                    { path: "lupa-password", element: <ForgotPasswordPage /> },
                ],
            },
            // Tujuan link email; tidak dibatasi tamu karena bisa dibuka saat masih login di perangkat ini.
            { path: "atur-ulang-password", element: <ResetPasswordPage /> },
            { path: "verifikasi-email", element: <VerifyEmailPage /> },

            // Menu orang tua (PRD 8.1). UI menyusul; rute dan guard sudah aktif.
            {
                element: <RequireAuth />,
                children: [
                    { path: "jadwal", element: <SchedulesPage /> }, // WC-06
                    {
                        path: "jadwal/:scheduleId",
                        element: <ScheduleDetailPage />,
                    }, // WC-07
                    { path: "jadwal-saya", element: <MySchedulesPage /> }, // WC-09
                    {
                        path: "jadwal-saya/:registrationId",
                        element: <InstructionsPage />,
                    }, // WC-13
                    { path: "rapor", element: <ReportsPage /> },
                    // RB-09: rapor yang belum terbit (tombol "Lihat" di daftar rapor).
                    {
                        path: "rapor/menunggu/:registrationId",
                        element: <ReportPendingPage />,
                    },
                    {
                        // WC-20 s.d. WC-23: tab Ringkasan / Analisis keunggulan / Detail per nomor.
                        path: "rapor/:resultId",
                        element: <ReportLayout />,
                        children: [
                            { index: true, element: <ReportSummaryPage /> },
                            {
                                path: "analisis",
                                element: <ReportAnalysisPage />,
                            },
                            { path: "nomor", element: <ReportAnswersPage /> },
                        ],
                    },
                    { path: "profil", element: <ProfilePage /> }, // WC-03
                    { path: "ubah-password", element: <ChangePasswordPage /> }, // menu Akun, WC-04
                ],
            },
        ],
    },
    // Ruang Try Out: layar penuh tanpa Header/Footer (PRD 8.1). UI menyusul (WC-14 s.d. WC-18).
    {
        element: <RequireAuth />,
        children: [{ path: "ujian/:attemptId", element: <ExamPage /> }],
    },
    { path: "*", element: <NotFoundPage /> },
]);
