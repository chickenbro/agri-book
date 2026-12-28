export default { reactStrictMode: true, poweredByHeader: false, async headers() { return [{source:"/sw.js",headers:[{key:"Cache-Control",value:"no-cache"}]}]; } };
