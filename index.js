const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ]
});

const userMessages = new Map();
const userSpins = new Map();

// الجوائز (عدلها براحتك)
const prizes = ["🎁 رتبة مميزة", "🪙 1000 عملة", "🎉 حظ أوفر", "⭐ 500 خبرة"];

client.once('ready', () => console.log(`تم تشغيل البوت: ${client.user.tag}`));

// حساب الرسائل
client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.guild) return;

    const count = (userMessages.get(message.author.id) || 0) + 1;
    userMessages.set(message.author.id, count);

    // كل 60 رسالة تعطيه تدويرة
    if (count % 60 === 0) {
        const spins = userSpins.get(message.author.id) || 0;
        userSpins.set(message.author.id, spins + 1);
        message.channel.send(`🎉 مبروك <@${message.author.id}>! جمعت 60 رسالة وربحت تدويرة لعجلة الحظ!`);
    }
});

// أمر إرسال العجلة (للمشرفين)
client.on('messageCreate', async (message) => {
    if (message.content === '!wheel' && message.member.permissions.has('Administrator')) {
        const embed = new EmbedBuilder()
            .setTitle('🎡 عجلة الحظ')
            .setDescription('اضغط على الزر أدناه لتدوير العجلة!\n*(تحتاج 60 رسالة لكل تدويرة)*')
            .setColor('#FFD700');

        const button = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('spin')
                .setLabel('تدوير العجلة 🎡')
                .setStyle(ButtonStyle.Success)
        );

        await message.channel.send({ embeds: [embed], components: [button] });
    }
});

// عند الضغط على الزر
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton() || interaction.customId !== 'spin') return;

    const spins = userSpins.get(interaction.user.id) || 0;

    if (spins < 1) {
        const count = userMessages.get(interaction.user.id) || 0;
        const remaining = 60 - (count % 60);
        return interaction.reply({
            content: `❌ لا يمكنك التدوير! لم تصل إلى الحد المطلوب (متبقي لك ${remaining} رسالة).`,
            ephemeral: true
        });
    }

    userSpins.set(interaction.user.id, spins - 1);
    await interaction.reply({ content: '🔄 جاري تدوير العجلة...', ephemeral: true });

    setTimeout(() => {
        const prize = prizes[Math.floor(Math.random() * prizes.length)];
        interaction.followUp({ content: `🎡 **مبروك!** حصلت على: **${prize}**`, ephemeral: true });
    }, 3000);
});

client.login('MTUzOTM4NDkxNDM3NjY1NDkyOA.GKivsf.LCaM26L-iJ9pKPy1O7Ep5o9PnAj3SygC0OQMA4');
