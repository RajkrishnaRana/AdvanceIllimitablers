export const locationData = [
    {
        latitude: 22.7022268,
        longitude: 88.382647,
        accuracy: 13.336999893188477,
    },
    {
        latitude: 22.7022377,
        longitude: 88.3826374,
        accuracy: 11.543999671936035,
    },
    {
        latitude: 22.7012284,
        longitude: 88.3822635,
        accuracy: 11.496999740600586,
    },
    {
        latitude: 22.7013333,
        longitude: 88.38228,
        accuracy: 7.699999809265137,
    },
    {
        latitude: 22.7013333,
        longitude: 88.38228,
        accuracy: 54.303001403808594,
    },
    {
        latitude: 22.7005037,
        longitude: 88.3824355,
        accuracy: 29.864999771118164,
    },
    {
        latitude: 22.7003851,
        longitude: 88.383282,
        accuracy: 32.742000579833984,
    },
    {
        latitude: 22.7007067,
        longitude: 88.3833079,
        accuracy: 18.804000854492188,
    },
    {
        latitude: 22.7007909,
        longitude: 88.3833601,
        accuracy: 14.753999710083008,
    },
    {
        latitude: 22.7011834,
        longitude: 88.3834288,
        accuracy: 17.79800033569336,
    },
    {
        latitude: 22.701227,
        longitude: 88.3830554,
        accuracy: 13.597999572753906,
    },
    {
        latitude: 22.7013209,
        longitude: 88.3827485,
        accuracy: 12.336000442504883,
    },
    {
        latitude: 22.7012509,
        longitude: 88.3825006,
        accuracy: 12.730999946594238,
    },
    {
        latitude: 22.7006096,
        longitude: 88.3823421,
        accuracy: 24.434999465942383,
    },
    {
        latitude: 22.7003401,
        longitude: 88.382221,
        accuracy: 41.20100021362305,
    },
    {
        latitude: 22.7003284,
        longitude: 88.3821997,
        accuracy: 8.899999618530273,
    },
    // bridge locations are added here
    {
        latitude: 22.700556,
        longitude: 88.382289,
        accuracy: 41.20100021362305,
    },
    {
        latitude: 22.700607,
        longitude: 88.382088,
        accuracy: 2.336000442504883,
    },
    {
        latitude: 22.700651,
        longitude: 88.38197,
        accuracy: 5.336000442504883,
    },
    {
        latitude: 22.700636,
        longitude: 88.381885,
        accuracy: 8.336000442504883,
    },
    {
        latitude: 22.700582,
        longitude: 88.382238,
        accuracy: 7.699999809265137,
    },
    {
        latitude: 22.700457,
        longitude: 88.382529,
        accuracy: 12.730999946594238,
    },
];

export function pickRandomLocation() {
    const idx = Math.floor(Math.random() * locationData.length);
    return locationData[idx];
}

export const mainPoint = {
    latitude: 22.7022268,
    longitude: 88.382647,
    accuracy: 13.336999893188477,
};
