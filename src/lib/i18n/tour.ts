import type { BaseLang } from "../prefs-types";

// Page guides (components/page-tour.tsx). Each value is "Title|Text".
export const tourDict: Record<BaseLang, Record<string, string>> = {
  pt: {
    "tour.skip": "Saltar",
    "tour.back": "Voltar",
    "tour.next": "Seguinte",
    "tour.done": "Percebi",
    "tour.index.intro":
      "O teu Diário|É a página que abre sempre. Mostra o teu dia: quem vem a seguir, o que falta responder e quanto já faturaste. Vamos ver cada parte.",
    "tour.index.focus":
      "A seguir|A próxima marcação: hora, cliente, serviço e quanto falta. Clica para a abrir. Num dia livre, mostra a próxima marcação dos dias seguintes e deixa-te partilhar a tua página.",
    "tour.index.ring":
      "O anel do dia|Enche-se com as marcações que já fizeste, com o faturado de hoje ao lado (sem contar faltas). Clica para abrir as estatísticas.",
    "tour.index.needs":
      "Precisa de ti|Os pedidos novos, se aprovas as marcações à mão, e as marcações que já passaram sem estado. Confirma, dá como feita ou marca falta num clique.",
    "tour.index.timeline":
      "Marcações de hoje|O dia numa linha do tempo. A marca azul mostra onde estás agora; as que já passaram ficam mais claras.",
    "tour.index.week":
      "Esta semana|Quantas marcações tens em cada dia, com hoje a azul, e o total faturado. Ajuda a ver os dias fracos para os encheres.",
    "tour.agenda.intro":
      "A tua Agenda|Todas as marcações, dia a dia, numa grelha com as horas do teu horário.",
    "tour.agenda.week":
      "A semana|Clica num dia para o abrir; as setas mudam de semana. Um ponto azul marca o dia de hoje.",
    "tour.agenda.free":
      "Horas livres|Os espaços livres grandes aparecem tracejados a azul («Livre 14:00–15:30»), para veres logo o que falta encher. Clica num espaço vazio para marcar ou bloquear essa hora.",
    "tour.agenda.blocks":
      "As marcações|Cada bloco mostra o cliente e o serviço; a barra à esquerda diz o estado. Clica para ver os detalhes, confirmar, dar como concluída ou marcar falta.",
    "tour.agenda.team":
      "Com equipa|Com mais pessoas na equipa, aparecem os nomes por cima da grelha, para veres só a agenda de quem quiseres.",
    "tour.clients.intro":
      "Os teus clientes|Cada pessoa que marca fica guardada aqui sozinha, com o histórico de visitas. Não precisas de criar nada.",
    "tour.clients.search": "Procurar|Escreve um nome ou um telemóvel.",
    "tour.clients.lost":
      "Perdidos|Quem não volta há 60 dias e não tem nada marcado. Cada um tem um botão de WhatsApp com uma mensagem pronta e o link da tua página, para o convidares a voltar.",
    "tour.clients.each":
      "Cada cliente|Mostra a última visita e quantas já fez. Clica para abrir a ficha: de quanto em quanto tempo vem, quanto gastou, histórico, notas, marcar, editar, bloquear ou apagar.",
    "tour.manage.intro":
      "O teu Negócio|Tudo o que define como os clientes marcam contigo: a tua página, serviços, equipa, horários e regras.",
    "tour.manage.menu":
      "Cada parte|Página, serviços, equipa, horário, folgas, regras e sinal, lembretes e cartão cliente. Clica numa para a abrir e mudar.",
    "tour.manage.pro":
      "SYCRAS Pro|O teu plano e o estado da subscrição. Clica para ver o que inclui e gerir o pagamento.",
  },
  en: {
    "tour.skip": "Skip",
    "tour.back": "Back",
    "tour.next": "Next",
    "tour.done": "Got it",
    "tour.index.intro":
      "Your Today page|It always opens first. It shows your day: who is next, what needs an answer and what you earned. Let's see each part.",
    "tour.index.focus":
      "Up next|The next booking: time, client, service and how long until then. Click to open it. On a free day it shows the next booking after today and lets you share your page.",
    "tour.index.ring":
      "Your day|Fills up with the bookings you've done, with today's earnings beside it (no-shows not counted). Click for the statistics.",
    "tour.index.needs":
      "Needs you|New requests, if you approve bookings yourself, and past bookings with no status. Confirm, mark done or no-show in one click.",
    "tour.index.timeline":
      "Today's bookings|Your day on a timeline. The blue mark shows where you are now; past ones are lighter.",
    "tour.index.week":
      "This week|How many bookings you have each day, today in blue, and the total earned. It shows the slow days to fill.",
    "tour.agenda.intro":
      "Your calendar|Every booking, day by day, on a grid with your opening hours.",
    "tour.agenda.week":
      "The week|Click a day to open it; the arrows change the week. A blue dot marks today.",
    "tour.agenda.free":
      "Free time|Large free stretches are drawn dashed in blue («Free 14:00–15:30»), so you see what is left to fill. Click an empty space to book or block that time.",
    "tour.agenda.blocks":
      "Bookings|Each block shows the client and the service; the bar on the left is the status. Click to see details, confirm, complete or mark a no-show.",
    "tour.agenda.team":
      "With a team|With more people on the team, their names show above the grid, so you can see one person's calendar.",
    "tour.clients.intro":
      "Your clients|Everyone who books is saved here on their own, with their visit history. Nothing to create.",
    "tour.clients.search": "Search|Type a name or a phone number.",
    "tour.clients.lost":
      "Lost|Clients who haven't been back in 60 days and have nothing booked. Each one has a WhatsApp button with a ready message and your page link.",
    "tour.clients.each":
      "Each client|Shows the last visit and how many so far. Click to open their card: how often they come, what they spent, history, notes, book, edit, block or delete.",
    "tour.manage.intro":
      "Your business|Everything that shapes how clients book with you: your page, services, team, hours and rules.",
    "tour.manage.menu":
      "Each part|Page, services, team, hours, time off, rules and deposit, reminders and loyalty card. Click one to open and change it.",
    "tour.manage.pro":
      "SYCRAS Pro|Your plan and subscription status. Click to see what it includes and manage payment.",
  },
};
