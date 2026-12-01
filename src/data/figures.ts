// Third-party figures. Every one is an MDN Web Docs diagram, loaded from MDN's own servers.
// MDN text and images are by Mozilla contributors under a Creative Commons licence
// (CC BY-SA 2.5 unless a page says otherwise), so each figure keeps a visible credit and a link back.

const SHARED = 'https://mdn.github.io/shared-assets/images/diagrams/http';
const SS = 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview';

const OVERVIEW = 'https://developer.mozilla.org/docs/Web/HTTP/Guides/Overview';
const MESSAGES = 'https://developer.mozilla.org/docs/Web/HTTP/Guides/Messages';
const CLIENT_SERVER = 'https://developer.mozilla.org/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview';

export interface Figure {
  src: string;
  alt: string;
  /** How to read the picture, in one or two sentences. */
  read: string;
  /** What it corresponds to in this repository. */
  here?: string;
  creditHref: string;
  creditLabel: string;
}

export const FIGURES = {
  chain: {
    src: `${SHARED}/overview/client-server-chain.svg`,
    alt: 'An HTTP request from a client forwarded by several proxies to a server, and a response taking the same route back.',
    read: 'The request goes out on the left, may pass through helpers on the way, reaches the server, and the response retraces the same path.',
    here: 'In this app the “server” box is Laravel. You never see the helpers, but the same round trip happens for every page and every /api call.',
    creditHref: OVERVIEW,
    creditLabel: 'MDN: An overview of HTTP',
  },
  request: {
    src: `${SHARED}/overview/http-request.svg`,
    alt: 'Overview of an HTTP GET request with its headers.',
    read: 'The first line holds the verb and the path. The lines under it are headers. A GET request usually has no body.',
    here: 'Opening /items in the browser sends exactly this shape. Laravel reads the verb and path to pick a route.',
    creditHref: OVERVIEW,
    creditLabel: 'MDN: An overview of HTTP',
  },
  response: {
    src: `${SHARED}/overview/http-response.svg`,
    alt: 'Overview of a 200 OK HTTP response to a GET request, including response headers.',
    read: 'The first line holds the status code. Then come headers, a blank line and the body, which is the HTML or JSON itself.',
    here: 'A successful items page is a 200 with an HTML body. GET /api/items is a 200 with a JSON body.',
    creditHref: OVERVIEW,
    creditLabel: 'MDN: An overview of HTTP',
  },
  anatomy: {
    src: `${SHARED}/messages/http-message-anatomy.svg`,
    alt: 'Requests and responses share a common structure in HTTP.',
    read: 'Requests and responses are built from the same four pieces: a start line, headers, an empty line, and an optional body.',
    here: 'Once you can find those four pieces, a request log, a browser network tab and a Laravel test all read the same way.',
    creditHref: MESSAGES,
    creditLabel: 'MDN: HTTP messages',
  },
  requestHeaders: {
    src: `${SHARED}/messages/request-headers.svg`,
    alt: 'Example of headers in an HTTP request.',
    read: 'Headers describe the sender and what it wants: which site, which formats it accepts, which language, and so on.',
    here: 'An Accept: application/json header is one way Laravel decides to answer with JSON. The bootstrap file also treats every /api/* URL that way.',
    creditHref: MESSAGES,
    creditLabel: 'MDN: HTTP messages',
  },
  responseHeaders: {
    src: `${SHARED}/messages/response-headers.svg`,
    alt: 'Example of headers in an HTTP response.',
    read: 'Response headers describe the answer: its type, its size, and how long it may be cached.',
    here: 'The Content-Type header is what tells a browser to draw HTML but tells an API client to parse JSON.',
    creditHref: MESSAGES,
    creditLabel: 'MDN: HTTP messages',
  },
  fetching: {
    src: `${SHARED}/overview/fetching-a-page.svg`,
    alt: 'A single web document composed from multiple resources from different servers.',
    read: 'One page on screen is usually several requests: the HTML first, then styles, scripts and images, each fetched separately.',
    here: 'Your items page is one request for HTML. The browser then asks separately for any CSS or script the layout links to.',
    creditHref: OVERVIEW,
    creditLabel: 'MDN: An overview of HTTP',
  },
  staticServer: {
    src: `${SS}/basic_static_app_server.png`,
    alt: 'A simplified diagram of a static web server.',
    read: 'A static site is a folder of finished files. The server finds the file that matches the URL and sends it back unchanged.',
    here: 'The legacy/ folder in this repo is one step up from this picture: one PHP file per page, each doing its own database work. Laravel replaces that with routes and controllers.',
    creditHref: CLIENT_SERVER,
    creditLabel: 'MDN: Client-server overview',
  },
  dynamicServer: {
    src: `${SS}/web_application_with_html_and_steps.png`,
    alt: 'A web server that uses server-side code to read from a database and build HTML from templates, with numbered steps.',
    read: 'Follow the numbers. The request comes in, code decides what is needed, it reads or writes the database, then fills a template to make the HTML that goes back.',
    here: 'This is the picture behind Laravel MVC. MDN uses Django’s words for the boxes; the next widget translates them into this project’s files.',
    creditHref: CLIENT_SERVER,
    creditLabel: 'MDN: Client-server overview',
  },
} satisfies Record<string, Figure>;

export type FigureId = keyof typeof FIGURES;
