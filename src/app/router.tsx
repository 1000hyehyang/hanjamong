import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "../shared/components/AppLayout";
import { BookmarksPage } from "../features/bookmarks/BookmarksPage";
import { LearnListPage } from "../features/learn/LearnListPage";
import { LearnPage } from "../features/learn/LearnPage";
import { LearnSelectPage } from "../features/learn/LearnSelectPage";
import { ConceptsSelectPage } from "../features/concepts/ConceptsSelectPage";
import { AntonymsListPage } from "../features/concepts/AntonymsListPage";
import { AntonymsPage } from "../features/concepts/AntonymsPage";
import { ConfusingHanjaListPage } from "../features/concepts/ConfusingHanjaListPage";
import { ConfusingHanjaPage } from "../features/concepts/ConfusingHanjaPage";
import { FormationPage } from "../features/concepts/FormationPage";
import { StrokeOrderPage } from "../features/concepts/StrokeOrderPage";
import { HomophonesListPage } from "../features/concepts/HomophonesListPage";
import { HomophonesPage } from "../features/concepts/HomophonesPage";
import { SynonymsListPage } from "../features/concepts/SynonymsListPage";
import { SynonymsPage } from "../features/concepts/SynonymsPage";

const loadQuizSession = async () => ({
  Component: (await import("../features/quiz/QuizSessionPage")).QuizSessionPage,
});

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <LearnSelectPage /> },
      {
        path: "/privacy.html",
        lazy: async () => ({ Component: (await import("../features/privacy/PrivacyPage")).PrivacyPage }),
      },
      { path: "/learn", element: <Navigate to="/" replace /> },
      { path: "/learn/:grade/list", element: <LearnListPage /> },
      { path: "/learn/:grade", element: <LearnPage /> },
      {
        path: "/quiz",
        lazy: async () => ({ Component: (await import("../features/quiz/QuizSelectPage")).QuizSelectPage }),
      },
      { path: "/quiz/review", lazy: loadQuizSession },
      {
        path: "/quiz/:grade",
        lazy: async () => ({ Component: (await import("../features/quiz/QuizTypeSelectPage")).QuizTypeSelectPage }),
      },
      {
        path: "/quiz/:grade/:type/sets",
        lazy: async () => ({ Component: (await import("../features/quiz/QuizSetSelectPage")).QuizSetSelectPage }),
      },
      { path: "/quiz/:grade/:type/set/:setIndex", lazy: loadQuizSession },
      { path: "/quiz/:grade/:type", lazy: loadQuizSession },
      { path: "/bookmarks", element: <BookmarksPage /> },
      {
        path: "/wrong",
        lazy: async () => ({ Component: (await import("../features/wrong-notes/WrongNotesPage")).WrongNotesPage }),
      },
      { path: "/concepts", element: <ConceptsSelectPage /> },
      { path: "/concepts/stroke-order", element: <StrokeOrderPage /> },
      { path: "/concepts/formation", element: <FormationPage /> },
      { path: "/concepts/confusing-hanja/list", element: <ConfusingHanjaListPage /> },
      { path: "/concepts/confusing-hanja", element: <ConfusingHanjaPage /> },
      { path: "/concepts/synonyms/list", element: <SynonymsListPage /> },
      { path: "/concepts/synonyms", element: <SynonymsPage /> },
      { path: "/concepts/antonyms/list", element: <AntonymsListPage /> },
      { path: "/concepts/antonyms", element: <AntonymsPage /> },
      { path: "/concepts/homophones/list", element: <HomophonesListPage /> },
      { path: "/concepts/homophones", element: <HomophonesPage /> },
    ],
  },
]);
